import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { clearReturn, getClient, hasSavedSession, isReturning, returnAddress } from "@/game/account";
import { hoodFrom, outfitFrom, type Look } from "@/game/hoodies";
import type { Key } from "@/game/i18n";
import { cleanName } from "@/game/online-room";

/** out: not signed in. fresh: signed in with Google, no Imposter account yet. stuck: could not be loaded. */
export type AccountStatus = "loading" | "out" | "fresh" | "ready" | "stuck";
export type Profile = { handle: string; name: string };
/** look is null until they pick a character. */
export type OwnProfile = Profile & { look: Look | null };
export type Friend = Profile & { state: "friend" | "asked_me" | "waiting" };

const COLUMNS = "handle, name, outfit, hood";
const FRIEND_ERRORS: Record<string, Key> = { not_found: "friendNotFound", own_handle: "friendSelf", too_many: "friendTooMany" };

function profileFrom(row: unknown): OwnProfile | null {
  if (!row) return null;
  const { handle, name, outfit, hood } = row as Profile & { outfit: string | null; hood: string | null };
  return { handle, name, look: outfit ? { outfit: outfitFrom(outfit), hood: hoodFrom(hood) } : null };
}

/** What the login server answers once the login itself has been deleted or ended. */
function loginGone(error: { name: string; code?: string }) {
  return error.code === "user_not_found" || error.code === "session_not_found" || error.name === "AuthSessionMissingError";
}

function handleTaken(error: { code?: string; message: string }) {
  return error.code === "23505" && error.message.includes("handle");
}

function firstName(user: User | null) {
  const meta = user?.user_metadata ?? {};
  const full = String(meta.given_name ?? meta.full_name ?? meta.name ?? "");
  return cleanName(full.trim().split(/\s+/)[0] ?? "");
}

export function useAccount() {
  const [status, setStatus] = useState<AccountStatus>("out");
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<OwnProfile | null>(null);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [returned, setReturned] = useState(false);
  const [error, setError] = useState<Key | null>(null);
  const started = useRef(false);

  const goOut = useCallback(() => {
    setUser(null);
    setProfile(null);
    setFriends([]);
    setStatus("out");
  }, []);

  const forget = useCallback(async (note: Key | null) => {
    try {
      const sb = await getClient();
      // "local" signs out of this game only. The default would also sign them out of the other games.
      await sb.auth.signOut({ scope: "local" });
    } catch { /* the saved login is cleared either way */ }
    goOut();
    setError(note);
  }, [goOut]);

  const loadFriends = useCallback(async () => {
    try {
      const sb = await getClient();
      const list = await sb.rpc("imposter_friend_list");
      if (list.error) throw list.error;
      setFriends((list.data ?? []) as Friend[]);
      return true;
    } catch {
      return false;
    }
  }, []);

  const load = useCallback(async (): Promise<"in" | "out" | "stuck"> => {
    setStatus("loading");
    setError(null);
    try {
      const sb = await getClient();
      const { data, error: sessionError } = await sb.auth.getSession();
      const me = data.session?.user ?? null;
      if (!me) {
        goOut();
        // A saved login that could not be refreshed offline is still there, so offer another try.
        if (sessionError && hasSavedSession()) {
          setStatus("stuck");
          setError("accountOffline");
          return "stuck";
        }
        if (sessionError) setError("signInAgain");
        return "out";
      }
      setUser(me);
      const find = () => sb.from("imposter_profiles").select(COLUMNS).eq("user_id", me.id).maybeSingle();
      let row = await find();
      if (row.error) throw row.error;
      if (!row.data) {
        // Either the login was deleted from another game and this is its leftover,
        // or it is a new login whose Google account already has an account here.
        const check = await sb.auth.getUser();
        if (check.error) {
          if (!loginGone(check.error)) throw check.error;
          await forget("signInAgain");
          return "stuck";
        }
        const reclaimed = await sb.rpc("imposter_reclaim");
        if (reclaimed.error) throw reclaimed.error;
        if (reclaimed.data) row = await find();
        if (row.error) throw row.error;
      }
      setProfile(profileFrom(row.data));
      setStatus(row.data ? "ready" : "fresh");
      if (row.data) void loadFriends();
      return "in";
    } catch {
      setStatus("stuck");
      setError("accountOffline");
      return "stuck";
    }
  }, [forget, goOut, loadFriends]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const back = isReturning();
    if (!back && !hasSavedSession()) return;
    void load().then((result) => {
      if (!back) return;
      clearReturn();
      setReturned(true);
      if (result === "out") setError("signInUnfinished");
    });
  }, [load]);

  // An ended login should show here too.
  useEffect(() => {
    if (!user) return;
    let gone = false;
    let stop = () => {};
    void getClient().then((sb) => {
      if (gone) return;
      const { data } = sb.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_OUT") goOut();
      });
      stop = () => data.subscription.unsubscribe();
    });
    return () => {
      gone = true;
      stop();
    };
  }, [user, goOut]);

  const signIn = useCallback(async () => {
    setError(null);
    try {
      const sb = await getClient();
      const { error: failed } = await sb.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: returnAddress(), queryParams: { prompt: "select_account" } },
      });
      if (failed) throw failed;
    } catch {
      setError("signInFailed");
    }
  }, []);

  const signOut = useCallback(() => forget(null), [forget]);

  const userId = user?.id;

  const save = useCallback(async (next: Profile): Promise<boolean> => {
    if (!userId) return false;
    setError(null);
    try {
      const sb = await getClient();
      const clean = { handle: next.handle, name: cleanName(next.name) };
      const table = sb.from("imposter_profiles");
      const row = await (profile
        ? table.update(clean).eq("user_id", userId)
        : table.insert({ ...clean, user_id: userId })
      ).select(COLUMNS).single();
      if (row.error) {
        if (handleTaken(row.error)) {
          setError("handleTaken");
          return false;
        }
        // Already made on another phone: use that one.
        if (!profile && row.error.code === "23505") return (await load()) === "in";
        throw row.error;
      }
      setProfile(profileFrom(row.data));
      setStatus("ready");
      return true;
    } catch {
      setError("saveFailed");
      return false;
    }
  }, [userId, profile, load]);

  /** Quiet on failure: the phone has the character too, and the next change tries again. */
  const saveLook = useCallback(async (look: Look) => {
    if (!userId) return;
    try {
      const sb = await getClient();
      const row = await sb.from("imposter_profiles").update({ outfit: look.outfit, hood: look.hood ?? null }).eq("user_id", userId).select(COLUMNS).single();
      if (!row.error) setProfile(profileFrom(row.data));
    } catch { /* see above */ }
  }, [userId]);

  /** null when the answer could not be fetched. The database has the last word when saving. */
  const isFree = useCallback(async (handle: string): Promise<boolean | null> => {
    try {
      const sb = await getClient();
      const answer = await sb.rpc("imposter_handle_free", { wanted: handle });
      return answer.error ? null : answer.data === true;
    } catch {
      return null;
    }
  }, []);

  /**
   * Deletes the Imposter account and nothing else. The login itself must stay:
   * Safarpolis and Saap Seedhi accounts hang on the same one.
   */
  const remove = useCallback(async (): Promise<boolean> => {
    if (!userId) return false;
    setError(null);
    try {
      const sb = await getClient();
      const { error: failed } = await sb.from("imposter_profiles").delete().eq("user_id", userId);
      if (failed) throw failed;
    } catch {
      setError("deleteFailed");
      return false;
    }
    await forget(null);
    return true;
  }, [userId, forget]);

  const addFriend = useCallback(async (handle: string): Promise<"friend" | "waiting" | null> => {
    setError(null);
    try {
      const sb = await getClient();
      const answer = await sb.rpc("imposter_add_friend", { friend_handle: handle });
      if (answer.error) {
        setError(FRIEND_ERRORS[answer.error.message] ?? "friendFailed");
        return null;
      }
      await loadFriends();
      return answer.data as "friend" | "waiting";
    } catch {
      setError("friendFailed");
      return null;
    }
  }, [loadFriends]);

  const removeFriend = useCallback(async (handle: string) => {
    setError(null);
    try {
      const sb = await getClient();
      const answer = await sb.rpc("imposter_remove_friend", { friend_handle: handle });
      if (answer.error) throw answer.error;
      setFriends((list) => list.filter((friend) => friend.handle !== handle));
    } catch {
      setError("friendFailed");
    }
  }, []);

  return useMemo(() => ({
    status, profile, friends, returned, error,
    email: user?.email ?? "",
    suggestedName: firstName(user),
    signIn, signOut, retry: load, save, saveLook, isFree, remove, addFriend, removeFriend, refresh: loadFriends,
    clearError: () => setError(null),
  }), [status, profile, friends, returned, error, user, signIn, signOut, load, save, saveLook, isFree, remove, addFriend, removeFriend, loadFriends]);
}

export type Account = ReturnType<typeof useAccount>;
