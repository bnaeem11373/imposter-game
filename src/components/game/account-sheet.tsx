import { useEffect, useState, type ReactNode } from "react";
import { Check, Copy, Pencil, UserPlus, X } from "lucide-react";
import { Hoodie } from "@/components/game/hoodie";
import { hoodOf, type Look } from "@/game/hoodies";
import type { Account, Friend, Profile } from "@/components/game/use-account";
import { cleanHandle, HANDLE_MAX, isHandle } from "@/game/handle";
import { t, type Key, type Lang } from "@/game/i18n";
import { cleanName } from "@/game/online-room";

const FIELD = "min-h-12 w-full min-w-0 rounded-card border border-line bg-bg px-3 text-base outline-none focus:border-primary";
const MAIN = "min-h-12 w-full rounded-card bg-primary px-4 text-base font-semibold text-bg disabled:opacity-40";
const PLAIN = "min-h-12 w-full rounded-card border border-line px-4 text-sm font-semibold text-fg disabled:opacity-40";

export function AccountSheet({ lang, account, look, onDress, onSignIn, onClose }: { lang: Lang; account: Account; look: Look; onDress: () => void; onSignIn: () => void; onClose: () => void }) {
  const [view, setView] = useState<"friends" | "edit" | "delete">("friends");
  const { status, error, clearError, refresh } = account;

  useEffect(() => {
    if (status !== "ready") return;
    void refresh();
    const again = () => { if (!document.hidden) void refresh(); };
    const id = setInterval(again, 15_000);
    document.addEventListener("visibilitychange", again);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", again);
    };
  }, [status, refresh]);

  const go = (next: typeof view) => { clearError(); setView(next); };
  const title: Key = status === "fresh" ? "createAccount" : status !== "ready" ? "account" : view === "edit" ? "editProfile" : view === "delete" ? "deleteAccount" : "friends";

  return (
    <div className="fixed inset-0 z-40 grid place-items-center sheet-back p-4">
      <div role="dialog" aria-modal="true" aria-label={t(lang, title)} className="sheet-card w-full max-w-sm rounded-card border border-line bg-surface p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-primary">{t(lang, title)}</h2>
          <button type="button" aria-label={t(lang, "close")} className="-me-2 grid size-11 shrink-0 place-items-center text-muted" onClick={() => { clearError(); onClose(); }}><X className="size-5" /></button>
        </div>

        {status === "loading" ? <p className="py-6 text-center text-sm text-muted">{t(lang, "accountLoading")}</p> : null}
        {status === "out" ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm leading-relaxed text-fg">{t(lang, "accountWhy")}</p>
            <GoogleButton lang={lang} onSignIn={onSignIn} />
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
          ) : (
            <Friends lang={lang} account={account} profile={account.profile} look={look} onDress={onDress} onEdit={() => go("edit")} />
          )
        ) : null}

        {error ? <p role="alert" className="mt-3 text-center text-sm text-danger">{t(lang, error)}</p> : null}
      </div>
    </div>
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

function Friends({ lang, account, profile, look, onDress, onEdit }: { lang: Lang; account: Account; profile: Profile; look: Look; onDress: () => void; onEdit: () => void }) {
  const paint = hoodOf(look.hood ?? "cyan");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Key | null>(null);
  const [copied, setCopied] = useState(false);
  const [leaving, setLeaving] = useState<string | null>(null);
  const asks = account.friends.filter((friend) => friend.state === "asked_me");
  const pals = account.friends.filter((friend) => friend.state === "friend");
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
    setLeaving(null);
    setBusy(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2 rounded-card border border-line bg-bg px-3 py-2">
        <button type="button" aria-label={t(lang, "character")} onClick={onDress} className="grid h-14 w-11 shrink-0 place-items-center"><Hoodie color={paint.hex} eye={paint.eye} outfit={look.outfit} className="h-14" /></button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold"><bdi>{profile.name}</bdi></p>
          <p dir="ltr" className="truncate text-sm text-primary rtl:text-right">@{profile.handle}</p>
        </div>
        <button
          type="button"
          aria-label={t(lang, "copyHandle")}
          className="grid size-11 shrink-0 place-items-center text-muted"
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
        <button type="button" aria-label={t(lang, "editProfile")} className="grid size-11 shrink-0 place-items-center text-muted" onClick={onEdit}><Pencil className="size-4" /></button>
      </div>

      <form className="flex gap-2" onSubmit={(event) => { event.preventDefault(); if (isHandle(draft) && !busy) void add(draft); }}>
        <HandleField value={draft} label={t(lang, "friendHandle")} onChange={(next) => { account.clearError(); setNote(null); setDraft(next); }} />
        <button type="submit" aria-label={t(lang, "addFriend")} disabled={busy || !isHandle(draft)} className="grid size-12 shrink-0 place-items-center rounded-card bg-primary text-bg disabled:opacity-40"><UserPlus className="size-5" /></button>
      </form>
      {note ? <p role="status" className="-mt-2 text-sm text-good">{t(lang, note)}</p> : null}

      {asks.length > 0 ? (
        <List title={t(lang, "friendRequests")}>
          {asks.map((friend) => (
            <Row key={friend.handle} friend={friend}>
              <button type="button" disabled={busy} className="min-h-10 rounded-card bg-primary px-3 text-sm font-semibold text-bg disabled:opacity-40" onClick={() => void add(friend.handle)}>{t(lang, "accept")}</button>
              <button type="button" disabled={busy} aria-label={`${t(lang, "decline")} @${friend.handle}`} className="grid size-10 place-items-center text-muted" onClick={() => void drop(friend.handle)}><X className="size-4" /></button>
            </Row>
          ))}
        </List>
      ) : null}

      <List title={`${t(lang, "friends")} · ${pals.length}`}>
        {pals.length === 0 ? <li className="py-1 text-sm text-muted">{t(lang, "noFriends")}</li> : null}
        {pals.map((friend) => (
          <Row key={friend.handle} friend={friend}>
            {leaving === friend.handle ? (
              <button type="button" disabled={busy} className="min-h-10 rounded-card border border-danger px-3 text-sm text-danger" onClick={() => void drop(friend.handle)}>{t(lang, "remove")}</button>
            ) : (
              <button type="button" disabled={busy} aria-label={`${t(lang, "remove")} @${friend.handle}`} className="grid size-10 place-items-center text-muted" onClick={() => setLeaving(friend.handle)}><X className="size-4" /></button>
            )}
          </Row>
        ))}
      </List>

      {waiting.length > 0 ? (
        <List title={t(lang, "friendWaiting")}>
          {waiting.map((friend) => (
            <Row key={friend.handle} friend={friend}>
              <button type="button" disabled={busy} className="min-h-10 px-2 text-sm text-muted" onClick={() => void drop(friend.handle)}>{t(lang, "cancel")}</button>
            </Row>
          ))}
        </List>
      ) : null}

      <button type="button" className={PLAIN} onClick={() => void account.signOut()}>{t(lang, "signOut")}</button>
    </div>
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

function Row({ friend, children }: { friend: Friend; children: ReactNode }) {
  return (
    <li className="flex min-h-12 items-center gap-2 py-1">
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold"><bdi>{friend.name}</bdi></span>
        <span dir="ltr" className="block truncate text-xs text-muted rtl:text-right">@{friend.handle}</span>
      </span>
      {children}
    </li>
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
