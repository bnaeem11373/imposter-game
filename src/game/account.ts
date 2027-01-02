import type { SupabaseClient } from "@supabase/supabase-js";

/* Both values are public by design. The row rules in the database are what keep accounts private. */
export const SERVER = "https://vavwajjxpbzyxcwhhair.supabase.co";
export const PUBLIC_KEY = "sb_publishable_gXXBw9r4Mykffk2XY3s2UA_KFNm3Km9";

/**
 * Safarpolis and Saap Seedhi use the same login server and the same web address, so all three can see
 * each other's browser storage. A key of our own keeps their logins from counting here, and ours there.
 */
const SESSION_KEY = "imposter-auth";
const JOIN_KEY = "imposterJoin";

const RETURN_PARAMS = ["code", "error", "error_code", "error_description"];

let client: Promise<SupabaseClient> | null = null;

/** Downloaded only when somebody uses an account. */
export function getClient(): Promise<SupabaseClient> {
  client ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(SERVER, PUBLIC_KEY, {
      auth: { storageKey: SESSION_KEY, flowType: "pkce", detectSessionInUrl: true, persistSession: true },
    }),
  );
  client.catch(() => {
    client = null;
  });
  return client;
}

export function hasSavedSession(): boolean {
  try {
    return localStorage.getItem(SESSION_KEY) !== null;
  } catch {
    return false;
  }
}

/** True while Google is handing the player back to the game. */
export function isReturning(): boolean {
  if (typeof window === "undefined") return false;
  const url = new URL(window.location.href);
  return RETURN_PARAMS.some((key) => url.searchParams.has(key)) || /(^#|&)error=/.test(url.hash);
}

export function clearReturn() {
  const url = new URL(window.location.href);
  for (const key of RETURN_PARAMS) url.searchParams.delete(key);
  if (/(^#|&)error=/.test(url.hash)) url.hash = "";
  window.history.replaceState(window.history.state, "", url.toString());
}

export function returnAddress(): string {
  return `${window.location.origin}${import.meta.env.BASE_URL}`;
}

/** A room code survives the trip to Google and back. */
export function keepRoomCode(code: string) {
  try {
    if (code) sessionStorage.setItem(JOIN_KEY, code);
  } catch { /* private mode */ }
}

export function takeRoomCode(): string {
  try {
    const code = sessionStorage.getItem(JOIN_KEY) ?? "";
    sessionStorage.removeItem(JOIN_KEY);
    return code;
  } catch {
    return "";
  }
}
