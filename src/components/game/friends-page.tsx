import { useEffect, useState, type ReactNode } from "react";
import { Check, ChevronLeft, Copy, Pencil, Shirt, UserPlus, X } from "lucide-react";
import { Figure, FriendCard, FriendProfile, FriendRow, SendButton, usePicks } from "@/components/game/friends";
import { hoodOf, type Look } from "@/game/hoodies";
import { AgreeLine, LegalLinks } from "@/components/game/safety";
import type { Account, Friend, Profile } from "@/components/game/use-account";
import { cleanHandle, HANDLE_MAX, isHandle } from "@/game/handle";
import { t, type Key, type Lang } from "@/game/i18n";
import { cleanName } from "@/game/online-room";

const CAST: Look[] = [{ outfit: "cat", hood: "violet" }, { outfit: "king", hood: "amber" }, { outfit: "pirate", hood: "pink" }];
const FIELD = "min-h-12 w-full min-w-0 rounded-card border border-line bg-bg px-3 text-base outline-none focus:border-primary";
const MAIN = "min-h-12 w-full rounded-card bg-primary px-4 text-base font-semibold text-bg disabled:opacity-40";
const PLAIN = "min-h-12 w-full rounded-card border border-line px-4 text-sm font-semibold text-fg disabled:opacity-40";

/** The third page of the home screen: you, your friends, and the way to call them into a room. */
export function FriendsPage({ lang, account, look, onDress, onPlay, onJoin, onSignIn }: { lang: Lang; account: Account; look: Look; onDress: () => void; onPlay: (handles: string[]) => void; onJoin: (friend: Friend) => void; onSignIn: () => void }) {
  const [view, setView] = useState<"friends" | "edit" | "delete">("friends");
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { status, error, clearError, refresh } = account;
  const shown = status === "ready" && view === "friends" ? account.friends.find((friend) => friend.handle === open) : undefined;

  useEffect(() => {
    if (status !== "ready") return;
    void refresh();
  }, [status, refresh]);

  const go = (next: typeof view) => { clearError(); setView(next); };
  const title: Key | null = shown ? "profile" : status === "fresh" ? "createAccount" : status !== "ready" || view === "friends" ? null : view === "edit" ? "editProfile" : "deleteAccount";
  const back = status === "fresh" ? null : () => { clearError(); if (shown) setOpen(null); else setView(view === "delete" ? "edit" : "friends"); };
  const list = status === "ready" && view === "friends" && !shown;

  return (
    <section aria-label={t(lang, "friends")} className="flex min-h-0 flex-1 flex-col">
      {title ? (
        <div className="mb-2 flex min-h-11 shrink-0 items-center gap-1">
          {back ? <button type="button" aria-label={t(lang, "back")} className="-ms-2 grid size-11 shrink-0 place-items-center text-muted" onClick={back}><ChevronLeft className="size-6 rtl:-scale-x-100" /></button> : null}
          <h2 className="text-xl font-bold text-primary">{t(lang, title)}</h2>
        </div>
      ) : null}
      {status === "ready" && account.profile ? (
        <div hidden={!list} className={list ? "flex min-h-0 flex-1 flex-col" : undefined}>
          <Friends lang={lang} account={account} profile={account.profile} look={look} onDress={onDress} onEdit={() => go("edit")} onOpen={(handle) => { clearError(); setOpen(handle); }} onPlay={onPlay} onJoin={onJoin} />
        </div>
      ) : null}
      <div hidden={list} className={list ? undefined : "min-h-0 flex-1 overflow-y-auto pb-4 [scrollbar-width:none]"}>
        {status === "loading" ? <p className="py-6 text-center text-sm text-muted">{t(lang, "accountLoading")}</p> : null}
        {status === "out" ? (
          <div className="flex min-h-full flex-col justify-center gap-4">
            <div className="friend-cast" aria-hidden>
              {CAST.map((look) => <Figure key={look.outfit} look={look} />)}
            </div>
            <p className="text-center text-sm leading-relaxed text-fg">{t(lang, "accountWhy")}</p>
            <GoogleButton lang={lang} onSignIn={onSignIn} />
            <AgreeLine lang={lang} text="agreeSign" />
          </div>
        ) : null}
        {status === "stuck" ? (
          <div className="flex flex-col gap-2">
            <button type="button" className={MAIN} onClick={() => void account.retry()}>{t(lang, "tryAgain")}</button>
            <button type="button" className={PLAIN} onClick={() => void account.signOut()}>{t(lang, "signOut")}</button>
          </div>
        ) : null}
        {status === "fresh" ? (
          <ProfileForm
            lang={lang}
            account={account}
            start={{ name: account.suggestedName, handle: cleanHandle(account.suggestedName) }}
            action="createAccount"
            intro={<p className="text-sm leading-relaxed text-muted">{t(lang, "createHint")} <bdi dir="ltr" className="break-all text-fg">{account.email}</bdi></p>}
            cancel="signOut"
            onCancel={() => void account.signOut()}
            onDone={onDress}
          />
        ) : null}
        {status === "ready" && account.profile ? (
          view === "edit" ? (
            <>
              <ProfileForm lang={lang} account={account} start={account.profile} action="save" cancel="cancel" onCancel={() => go("friends")} onDone={() => go("friends")} />
              <button type="button" className="mt-3 min-h-11 w-full text-sm text-danger" onClick={() => go("delete")}>{t(lang, "deleteAccount")}</button>
            </>
          ) : view === "delete" ? (
            <DeleteAccount lang={lang} account={account} onKeep={() => go("edit")} />
          ) : shown ? (
            <FriendProfile key={shown.handle} lang={lang} friend={shown} busy={busy} onInvite={() => onPlay([shown.handle])} onRemove={async () => {
              setBusy(true);
              await account.removeFriend(shown.handle);
              setBusy(false);
              setOpen(null);
            }} onBlock={async () => {
              setBusy(true);
              await account.block(shown.handle, true);
              setBusy(false);
              setOpen(null);
            }} />
          ) : null
        ) : null}

      </div>
      {error ? <p role="alert" className="shrink-0 py-2 text-center text-sm text-danger">{t(lang, error)}</p> : null}
    </section>
  );
}

function ProfileForm({ lang, account, start, action, intro, cancel, onCancel, onDone }: {
  lang: Lang;
  account: Account;
  start: Profile;
  action: "createAccount" | "save";
  intro?: ReactNode;
  cancel: "signOut" | "cancel";
  onCancel: () => void;
  onDone?: () => void;
}) {
  const [name, setName] = useState(start.name);
  const [handle, setHandle] = useState(start.handle);
  const [busy, setBusy] = useState(false);
  const [free, setFree] = useState<{ handle: string; ok: boolean | null } | null>(null);
  const { isFree } = account;
  const valid = isHandle(handle);
  const mine = handle === account.profile?.handle;
  const known = !mine && free?.handle === handle ? free.ok : null;

  useEffect(() => {
    if (!valid || mine) return;
    let gone = false;
    const id = setTimeout(() => {
      void isFree(handle).then((ok) => { if (!gone) setFree({ handle, ok }); });
    }, 350);
    return () => {
      gone = true;
      clearTimeout(id);
    };
  }, [handle, valid, mine, isFree]);

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        const saved = await account.save({ name, handle });
        setBusy(false);
        if (saved) onDone?.();
      }}
    >
      {intro}
      <label className="block text-sm">
        <span className="mb-1.5 block font-semibold">{t(lang, "yourName")}</span>
        <input dir="auto" value={name} maxLength={20} autoComplete="off" className={FIELD} onChange={(event) => setName(event.target.value)} />
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block font-semibold">{t(lang, "handle")}</span>
        <HandleField value={handle} onChange={(next) => { account.clearError(); setHandle(next); }} />
        <span aria-live="polite" className={`mt-1.5 block text-xs ${!valid || known === null ? "text-muted" : known ? "text-good" : "text-danger"}`}>
          {t(lang, !valid || known === null ? "handleRule" : known ? "handleFree" : "handleTaken")}
        </span>
      </label>
      <button type="submit" disabled={busy || !cleanName(name) || !valid || known === false} className={MAIN}>{t(lang, action)}</button>
      <button type="button" disabled={busy} className={PLAIN} onClick={onCancel}>{t(lang, cancel)}</button>
    </form>
  );
}

function HandleField({ value, onChange, label }: { value: string; onChange: (next: string) => void; label?: string }) {
  return (
    <span dir="ltr" className="relative block min-w-0 flex-1">
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-muted">@</span>
      <input
        dir="ltr"
        value={value}
        aria-label={label}
        placeholder={label ? "handle" : undefined}
        // Room for a pasted @ before it is cleaned away.
        maxLength={HANDLE_MAX + 4}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className={`${FIELD} pl-8`}
        onChange={(event) => onChange(cleanHandle(event.target.value))}
      />
    </span>
  );
}

function Friends({ lang, account, profile, look, onDress, onEdit, onOpen, onPlay, onJoin }: { lang: Lang; account: Account; profile: Profile; look: Look; onDress: () => void; onEdit: () => void; onOpen: (handle: string) => void; onPlay: (handles: string[]) => void; onJoin: (friend: Friend) => void }) {
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Key | null>(null);
  const [copied, setCopied] = useState(false);
  const { pals, picked, full, toggle } = usePicks(account.friends);
  const asks = account.friends.filter((friend) => friend.state === "asked_me");
  const waiting = account.friends.filter((friend) => friend.state === "waiting");

  const add = async (handle: string) => {
    setBusy(true);
    setNote(null);
    const answer = await account.addFriend(handle);
    setBusy(false);
    if (!answer) return;
    setDraft("");
    setNote(answer === "friend" ? "friendAdded" : "friendAsked");
  };
  const drop = async (handle: string) => {
    setBusy(true);
    setNote(null);
    await account.removeFriend(handle);
    setBusy(false);
  };

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pb-3 [scrollbar-width:none] [&>*]:shrink-0">
        <div className="friend-me" style={{ ["--paint" as string]: hoodOf(look.hood ?? "cyan").hex }}>
          <button type="button" aria-label={t(lang, "character")} onClick={onDress} className="look-button relative shrink-0">
            <Figure look={look} className="h-28" />
            <span className="absolute -end-3 bottom-0 grid size-7 place-items-center rounded-full border border-line bg-bg text-primary"><Shirt className="size-3.5" /></span>
          </button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xl font-bold"><bdi>{profile.name}</bdi></p>
            <p dir="ltr" className="truncate text-sm text-primary rtl:text-right">@{profile.handle}</p>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                aria-label={t(lang, "copyHandle")}
                className="grid size-11 place-items-center rounded-card border border-line bg-bg text-muted"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(`@${profile.handle}`);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  } catch { /* the handle is on screen to read out */ }
                }}
              >
                {copied ? <Check className="size-4 text-good" /> : <Copy className="size-4" />}
              </button>
              <button type="button" aria-label={t(lang, "editProfile")} className="grid size-11 place-items-center rounded-card border border-line bg-bg text-muted" onClick={onEdit}><Pencil className="size-4" /></button>
            </div>
          </div>
        </div>

        <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); if (isHandle(draft) && !busy) void add(draft); }}>
          <HandleField value={draft} label={t(lang, "friendHandle")} onChange={(next) => { account.clearError(); setNote(null); setDraft(next); }} />
          <button type="submit" aria-label={t(lang, "addFriend")} disabled={busy || !isHandle(draft)} className="grid size-12 shrink-0 place-items-center rounded-card bg-primary text-bg disabled:opacity-40"><UserPlus className="size-5" /></button>
        </form>
        {note ? <p role="status" className="-mt-2 text-sm text-good">{t(lang, note)}</p> : null}

        {asks.length > 0 ? (
          <List title={t(lang, "friendRequests")}>
            {asks.map((friend) => (
              <FriendRow key={friend.handle} friend={friend} onOpen={() => onOpen(friend.handle)}>
                <button type="button" disabled={busy} className="min-h-10 rounded-card bg-primary px-3 text-sm font-semibold text-bg disabled:opacity-40" onClick={() => void add(friend.handle)}>{t(lang, "accept")}</button>
                <button type="button" disabled={busy} aria-label={`${t(lang, "decline")} @${friend.handle}`} className="grid size-10 place-items-center text-muted" onClick={() => void drop(friend.handle)}><X className="size-4" /></button>
              </FriendRow>
            ))}
          </List>
        ) : null}

        <section>
          <h3 className="mb-2 text-xs font-semibold text-muted">{t(lang, "friends")} · {pals.length}</h3>
          {pals.length === 0 ? <p className="text-sm text-muted">{t(lang, "noFriends")}</p> : (
            <ul className="grid grid-cols-2 gap-2">
              {pals.map((friend) => (
                <FriendCard key={friend.handle} lang={lang} friend={friend} on={picked.includes(friend.handle)} full={full} onOpen={() => onOpen(friend.handle)} onToggle={() => toggle(friend.handle)} onJoin={() => onJoin(friend)} />
              ))}
            </ul>
          )}
        </section>

        {waiting.length > 0 ? (
          <List title={t(lang, "friendWaiting")}>
            {waiting.map((friend) => (
              <FriendRow key={friend.handle} friend={friend} onOpen={() => onOpen(friend.handle)}>
                <button type="button" disabled={busy} className="min-h-10 px-2 text-sm text-muted" onClick={() => void drop(friend.handle)}>{t(lang, "cancel")}</button>
              </FriendRow>
            ))}
          </List>
        ) : null}
        {account.blocked.length > 0 ? (
          <List title={t(lang, "blockedList")}>
            {account.blocked.map((player) => (
              <li key={player.handle} className="flex min-h-12 items-center gap-2 text-sm">
                <span className="min-w-0 flex-1 truncate"><bdi className="font-semibold">{player.name}</bdi> <span dir="ltr" className="text-muted">@{player.handle}</span></span>
                <button type="button" disabled={busy} aria-label={`${t(lang, "unblock")} @${player.handle}`} className="min-h-10 px-2 text-sm text-muted" onClick={() => void account.block(player.handle, false)}>{t(lang, "unblock")}</button>
              </li>
            ))}
          </List>
        ) : null}
        <button type="button" className="min-h-11 self-center px-4 text-sm text-muted" onClick={() => void account.signOut()}>{t(lang, "signOut")}</button>
        <LegalLinks lang={lang} />
      </div>
      {pals.length > 0 ? <div className="shrink-0 pt-2"><SendButton lang={lang} count={picked.length} onSend={() => onPlay(picked)} /></div> : null}
    </>
  );
}

function List({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-1 text-xs font-semibold text-muted">{title}</h3>
      <ul className="flex flex-col divide-y divide-line">{children}</ul>
    </section>
  );
}

function DeleteAccount({ lang, account, onKeep }: { lang: Lang; account: Account; onKeep: () => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm leading-relaxed">{t(lang, "deleteWhat")}</p>
      <p className="text-sm font-semibold leading-relaxed text-good">{t(lang, "deleteSafe")}</p>
      <button type="button" disabled={busy} className="min-h-12 w-full rounded-card bg-danger px-4 text-base font-semibold text-bg disabled:opacity-40" onClick={async () => { setBusy(true); await account.remove(); setBusy(false); }}>{t(lang, "deleteAccount")}</button>
      <button type="button" disabled={busy} className={PLAIN} onClick={onKeep}>{t(lang, "keepAccount")}</button>
    </div>
  );
}

export function GoogleButton({ lang, onSignIn }: { lang: Lang; onSignIn: () => void }) {
  return (
    <button type="button" className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-card border border-[#747775] bg-white px-4 text-base font-semibold text-[#1f1f1f]" onClick={onSignIn}>
      <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
      </svg>
      {t(lang, "googleSignIn")}
    </button>
  );
}
