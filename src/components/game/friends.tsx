import { useEffect, useState, type ReactNode } from "react";
import { Check, Plus, Send, Share2, X } from "lucide-react";
import { Hoodie } from "@/components/game/hoodie";
import { ReportForm } from "@/components/game/safety";
import type { Account, Friend } from "@/components/game/use-account";
import { returnAddress } from "@/game/account";
import { play } from "@/game/ambience";
import { hoodOf, type Look } from "@/game/hoodies";
import { outfitName, t, type Lang } from "@/game/i18n";

/** A room holds ten, and you are one of them. */
const MOST = 9;

export function Figure({ look, className }: { look: Look | null; className?: string }) {
  const paint = hoodOf(look?.hood ?? "cyan");
  return <Hoodie color={paint.hex} eye={paint.eye} outfit={look?.outfit ?? "hoodie"} className={className} />;
}

export function FriendRow({ friend, onOpen, children }: { friend: Friend; onOpen: () => void; children?: ReactNode }) {
  return (
    <li className="flex min-h-14 items-center gap-2 py-1">
      <button type="button" className="flex min-w-0 flex-1 items-center gap-3 text-start" onClick={onOpen}>
        <Figure look={friend.look} className="h-12 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold"><bdi>{friend.name}</bdi></span>
          <span dir="ltr" className="block truncate text-xs text-muted rtl:text-right">@{friend.handle}</span>
        </span>
      </button>
      {children}
    </li>
  );
}

/** A friend on the friends page: tap for the profile, tick to invite. */
export function FriendCard({ lang, friend, on, full, onOpen, onToggle, onJoin }: { lang: Lang; friend: Friend; on: boolean; full: boolean; onOpen: () => void; onToggle: () => void; onJoin: () => void }) {
  return (
    <li className={`relative flex min-w-0 flex-col rounded-card border bg-surface ${on || friend.room ? "border-primary" : "border-line"}`}>
      <button type="button" className="flex min-w-0 flex-1 flex-col items-center px-2 pb-2 pt-3" onClick={onOpen}>
        <Figure look={friend.look} className="h-24" />
        <span className="mt-1 block max-w-full truncate text-sm font-semibold"><bdi>{friend.name}</bdi></span>
        <span dir="ltr" className="block max-w-full truncate text-xs text-muted">@{friend.handle}</span>
      </button>
      <span className="absolute end-0 top-0"><PickDot lang={lang} friend={friend} on={on} disabled={full && !on} onToggle={onToggle} /></span>
      {friend.room ? <button type="button" className="m-2 mt-0 min-h-10 rounded-card bg-primary text-sm font-semibold text-bg" onClick={onJoin}>{t(lang, "join")}</button> : null}
    </li>
  );
}

export function PickDot({ lang, friend, on, disabled, onToggle }: { lang: Lang; friend: Friend; on: boolean; disabled: boolean; onToggle: () => void }) {
  return (
    <button type="button" aria-pressed={on} disabled={disabled} aria-label={`${t(lang, "invite")} @${friend.handle}`} className="grid size-11 shrink-0 place-items-center disabled:opacity-40" onClick={onToggle}>
      <span className={`grid size-7 place-items-center rounded-full border-2 ${on ? "border-primary bg-primary text-bg" : "border-line text-muted"}`}>{on ? <Check className="size-4" strokeWidth={3} /> : <Plus className="size-4" />}</span>
    </button>
  );
}

/** Which friends are ticked. Someone who stops being a friend drops out by themselves. */
export function usePicks(friends: Friend[]) {
  const [ticked, setTicked] = useState<string[]>([]);
  const pals = friends.filter((friend) => friend.state === "friend");
  const picked = ticked.filter((handle) => pals.some((friend) => friend.handle === handle));
  return {
    pals,
    picked,
    full: picked.length >= MOST,
    toggle: (handle: string) => setTicked(picked.includes(handle) ? picked.filter((item) => item !== handle) : [...picked, handle].slice(0, MOST)),
    all: () => setTicked(picked.length === Math.min(pals.length, MOST) ? [] : pals.slice(0, MOST).map((friend) => friend.handle)),
  };
}

export function SendButton({ lang, count, busy, onSend }: { lang: Lang; count: number; busy?: boolean; onSend: () => void }) {
  return (
    <button type="button" disabled={busy || count === 0} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-card bg-primary px-4 text-base font-semibold text-bg active:scale-95 disabled:opacity-40" onClick={onSend}>
      <Send className="size-4 rtl:-scale-x-100" />{count === 0 ? t(lang, "pickFriends") : t(lang, "inviteCount", { n: count })}
    </button>
  );
}

export function FriendProfile({ lang, friend, busy, onInvite, onRemove, onBlock }: { lang: Lang; friend: Friend; busy: boolean; onInvite: () => void; onRemove: () => void; onBlock: () => void }) {
  const [sure, setSure] = useState<"remove" | "block" | null>(null);
  const isFriend = friend.state === "friend";
  return (
    <div className="flex flex-col gap-3">
      <div className="look-stage" style={{ ["--paint" as string]: hoodOf(friend.look?.hood ?? "cyan").hex }}>
        <span className="look-star"><Figure look={friend.look} /></span>
      </div>
      <div className="text-center">
        <p className="truncate text-xl font-bold"><bdi>{friend.name}</bdi></p>
        <p dir="ltr" className="text-sm text-primary">@{friend.handle}</p>
        <p className="mt-1 text-xs text-muted">{outfitName(lang, friend.look?.outfit ?? "hoodie")}</p>
      </div>
      {isFriend ? <button type="button" disabled={busy} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-card bg-primary px-4 text-base font-semibold text-bg disabled:opacity-40" onClick={onInvite}><Send className="size-4 rtl:-scale-x-100" />{t(lang, "invitePlay")}</button> : null}
      <button type="button" disabled={busy} className={`min-h-12 w-full rounded-card border px-4 text-sm font-semibold text-danger disabled:opacity-40 ${sure === "remove" ? "border-danger" : "border-line"}`} onClick={() => (sure === "remove" ? onRemove() : setSure("remove"))}>
        {sure === "remove" ? t(lang, "removeSure") : t(lang, isFriend ? "removeFriend" : friend.state === "waiting" ? "cancelRequest" : "decline")}
      </button>
      <ReportForm lang={lang} who={{ name: friend.name, handle: friend.handle }} />
      <button type="button" disabled={busy} className={`min-h-12 w-full rounded-card border px-4 text-sm font-semibold text-danger disabled:opacity-40 ${sure === "block" ? "border-danger" : "border-line"}`} onClick={() => (sure === "block" ? onBlock() : setSure("block"))}>
        {t(lang, sure === "block" ? "removeSure" : "block")}
      </button>
      <p className="-mt-1 text-center text-xs text-muted">{t(lang, "blockFriendWhat")}</p>
    </div>
  );
}

/** Opened inside a room: tick friends, send. The link is for everybody else. */
export function InviteSheet({ lang, account, code, invited, onSent, onClose }: {
  lang: Lang;
  account: Account;
  code: string;
  invited: string[];
  onSent: (handles: string[]) => void;
  onClose: () => void;
}) {
  const { pals, picked, full, toggle, all } = usePicks(account.friends);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const { clearError } = account;
  useEffect(() => clearError, [clearError]);
  const signedIn = account.status === "ready";

  const share = async () => {
    const url = `${returnAddress()}?room=${code}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Imposter", text: t(lang, "shareText", { n: code }), url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* they closed the share sheet */ }
  };

  return (
    <div className="fixed inset-0 z-40 grid place-items-center sheet-back p-4">
      <div role="dialog" aria-modal="true" aria-label={t(lang, "inviteFriends")} className="sheet-card flex w-full max-w-sm flex-col gap-3 rounded-card border border-line bg-surface p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-primary">{t(lang, "inviteFriends")}</h2>
          <button type="button" aria-label={t(lang, "close")} className="-me-2 grid size-11 shrink-0 place-items-center text-muted" onClick={onClose}><X className="size-5" /></button>
        </div>
        {!signedIn || pals.length === 0 ? (
          <p className="text-sm leading-relaxed text-muted">{t(lang, signedIn ? "inviteNoFriends" : "inviteSignIn")}</p>
        ) : (
          <>
            {pals.length > 1 ? <button type="button" className="-my-2 min-h-10 self-end text-sm font-semibold text-primary" onClick={all}>{t(lang, picked.length === Math.min(pals.length, MOST) ? "pickNone" : "pickAll")}</button> : null}
            <ul className="friend-scroll flex flex-col divide-y divide-line">
              {pals.map((friend) => {
                const on = picked.includes(friend.handle);
                return (
                  <FriendRow key={friend.handle} friend={friend} onOpen={() => { if (on || !full) toggle(friend.handle); }}>
                    {invited.includes(friend.handle) ? <span className="text-xs font-semibold text-good">{t(lang, "invited")}</span> : null}
                    <PickDot lang={lang} friend={friend} on={on} disabled={!on && full} onToggle={() => toggle(friend.handle)} />
                  </FriendRow>
                );
              })}
            </ul>
            <SendButton lang={lang} count={picked.length} busy={busy} onSend={async () => {
              setBusy(true);
              const sent = await account.invite(picked, code);
              setBusy(false);
              if (sent) onSent(picked);
            }} />
            <p className="-mt-1 text-center text-xs text-muted">{t(lang, "inviteSees")}</p>
          </>
        )}
        {account.error ? <p role="alert" className="text-center text-sm text-danger">{t(lang, account.error)}</p> : null}
        <button type="button" className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-card border border-line px-4 text-sm font-semibold" onClick={() => void share()}><Share2 className="size-4" />{t(lang, copied ? "linkCopied" : "shareLink")}</button>
      </div>
    </div>
  );
}

/** One piece of news at a time at the top of the home screen: an invite, a request, then a yes to your own request. */
export function FriendNews({ lang, account, onJoin }: { lang: Lang; account: Account; onJoin: (friend: Friend) => void }) {
  const [busy, setBusy] = useState(false);
  const [later, setLater] = useState<string[]>([]);
  const invite = account.friends.find((friend) => friend.room);
  const ask = account.friends.find((friend) => friend.state === "asked_me" && !later.includes(friend.handle));
  const yes = account.friends.find((friend) => friend.state === "friend" && account.accepted.includes(friend.handle));
  const friend = invite ?? ask ?? yes;
  const id = friend ? `${friend.handle}-${invite ? friend.room : friend.state}` : "";
  useEffect(() => { if (id) play("ding"); }, [id]);
  if (!friend) return null;

  const run = async (work: () => Promise<unknown>) => {
    setBusy(true);
    await work();
    setBusy(false);
  };
  const close = () => {
    if (invite) void run(() => account.closeInvite(friend.handle));
    else if (ask) setLater((list) => [...list, friend.handle]);
    else account.sawAccepted();
  };
  return (
    <div key={id} role="status" className="friend-news fixed inset-x-3 z-30 mx-auto flex max-w-sm items-center gap-3 rounded-card border border-primary bg-surface p-2.5">
      <Figure look={friend.look} className="h-14 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold"><bdi>{friend.name}</bdi></p>
        <p className="text-xs text-muted">{t(lang, invite ? "newsInvite" : ask ? "newsAsk" : "newsYes")}</p>
      </div>
      {invite ? <button type="button" disabled={busy} className="min-h-11 shrink-0 rounded-card bg-primary px-4 text-sm font-semibold text-bg disabled:opacity-40" onClick={() => onJoin(friend)}>{t(lang, "join")}</button> : null}
      {!invite && ask ? <button type="button" disabled={busy} className="min-h-11 shrink-0 rounded-card bg-primary px-4 text-sm font-semibold text-bg disabled:opacity-40" onClick={() => void run(() => account.addFriend(friend.handle))}>{t(lang, "accept")}</button> : null}
      <button type="button" disabled={busy} aria-label={t(lang, invite ? "decline" : "close")} className="-ms-2 grid size-11 shrink-0 place-items-center text-muted" onClick={close}><X className="size-5" /></button>
    </div>
  );
}
