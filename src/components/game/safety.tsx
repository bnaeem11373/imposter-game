import { Fragment, useState } from "react";
import { Flag, UserX, Volume2, VolumeX, X } from "lucide-react";
import { t, type Key, type Lang } from "@/game/i18n";
import type { RoomSnap } from "@/game/online-room";
import { REASONS, sendReport, type Reason, type Reported } from "@/game/report";

const PLAIN = "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-card border border-line px-4 text-sm font-semibold text-fg disabled:opacity-40";
const FIELD = "min-h-12 w-full min-w-0 rounded-card border border-line bg-bg px-3 text-base outline-none focus:border-primary";

function PageLink({ page, children }: { page: "terms" | "privacy" | "support"; children: string }) {
  return <a className="underline" href={`${import.meta.env.BASE_URL}${page}.html`} target="_blank" rel="noopener">{children}</a>;
}

/** Shown wherever somebody is about to sign in or meet other players. */
export function AgreeLine({ lang, text }: { lang: Lang; text: "agreePlay" | "agreeSign" }) {
  return (
    <p className="text-center text-xs leading-relaxed text-muted">
      {t(lang, text).split(/(\{terms\}|\{privacy\})/).map((part, index) => (
        <Fragment key={index}>
          {part === "{terms}" ? <PageLink page="terms">{t(lang, "termsLink")}</PageLink> : part === "{privacy}" ? <PageLink page="privacy">{t(lang, "privacyLink")}</PageLink> : part}
        </Fragment>
      ))}
    </p>
  );
}

export function LegalLinks({ lang }: { lang: Lang }) {
  return (
    <p className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-muted">
      <PageLink page="privacy">{t(lang, "privacyPage")}</PageLink>
      <PageLink page="terms">{t(lang, "termsPage")}</PageLink>
      <PageLink page="support">{t(lang, "helpPage")}</PageLink>
    </p>
  );
}

/** A button that opens the report form in its place. */
export function ReportForm({ lang, who }: { lang: Lang; who: Reported }) {
  const [step, setStep] = useState<"closed" | "open" | "busy" | "failed" | "sent">("closed");
  const [why, setWhy] = useState<Reason>("abuse");
  const [more, setMore] = useState("");
  if (step === "sent") return <p role="status" className="text-center text-sm text-good">{t(lang, "reportSent")}</p>;
  if (step === "closed") return <button type="button" className={PLAIN} onClick={() => setStep("open")}><Flag className="size-4" />{t(lang, "report")}</button>;
  return (
    <form
      className="flex flex-col gap-2 rounded-card border border-line p-3"
      onSubmit={async (event) => {
        event.preventDefault();
        setStep("busy");
        setStep((await sendReport(who, why, more)) ? "sent" : "failed");
      }}
    >
      <label className="text-sm">
        <span className="mb-1 block font-semibold">{t(lang, "reportWhat")}</span>
        <select className={FIELD} value={why} onChange={(event) => setWhy(event.target.value as Reason)}>
          {REASONS.map((id) => <option key={id} value={id}>{t(lang, `why_${id}` as Key)}</option>)}
        </select>
      </label>
      <label className="text-sm">
        <span className="mb-1 block font-semibold">{t(lang, "reportMore")}</span>
        <input dir="auto" className={FIELD} value={more} maxLength={500} onChange={(event) => setMore(event.target.value)} />
      </label>
      <p className="text-xs leading-relaxed text-muted">{t(lang, "reportInfo")}</p>
      {step === "failed" ? <p role="alert" className="text-sm text-danger">{t(lang, "reportFailed")}</p> : null}
      <button type="submit" disabled={step === "busy"} className="min-h-12 w-full rounded-card bg-primary px-4 text-base font-semibold text-bg disabled:opacity-40">{t(lang, "reportSend")}</button>
    </form>
  );
}

/** What you can do about another player in an online room. Only the host gets onKick. */
export function PlayerSheet({ lang, name, room, muted, blocked, onMute, onBlock, onKick, onClose }: {
  lang: Lang;
  name: string;
  room: string;
  muted: boolean;
  blocked: boolean;
  onMute: () => void;
  onBlock: () => void;
  onKick?: () => void;
  onClose: () => void;
}) {
  const [sure, setSure] = useState(false);
  const title = blocked ? t(lang, "blockedPlayer") : name;
  return (
    <div className="fixed inset-0 z-40 grid place-items-center sheet-back p-4">
      <div role="dialog" aria-modal="true" aria-label={title} className="sheet-card flex max-h-full w-full max-w-sm flex-col gap-3 overflow-y-auto rounded-card border border-line bg-surface p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="min-w-0 truncate text-xl font-bold text-primary"><bdi>{title}</bdi></h2>
          <button type="button" aria-label={t(lang, "close")} className="-me-2 grid size-11 shrink-0 place-items-center text-muted" onClick={onClose}><X className="size-5" /></button>
        </div>
        {blocked ? null : <button type="button" aria-pressed={muted} className={PLAIN} onClick={onMute}>{muted ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}{t(lang, muted ? "unmute" : "mute")}</button>}
        <ReportForm lang={lang} who={{ name, room }} />
        <button type="button" className={PLAIN} onClick={onBlock}><UserX className="size-4" />{t(lang, blocked ? "unblock" : "block")}</button>
        <p className="-mt-1 text-center text-xs text-muted">{t(lang, "blockWhat")}</p>
        {onKick ? <button type="button" className={`min-h-12 w-full rounded-card border px-4 text-sm font-semibold text-danger ${sure ? "border-danger" : "border-line"}`} onClick={() => (sure ? onKick() : setSure(true))}>{t(lang, sure ? "removeSure" : "kick")}</button> : null}
      </div>
    </div>
  );
}

/** The room as it looks on a phone that blocked some of its players: no name, voice or video. */
export function withoutBlocked(snap: RoomSnap, blocked: string[], name: string): RoomSnap {
  if (!snap.seats.some((seat) => blocked.includes(seat.id))) return snap;
  const hide = <T extends { id: string; name: string }>(list: T[]) => list.map((item) => (blocked.includes(item.id) ? { ...item, name } : item));
  return {
    ...snap,
    seats: hide(snap.seats).map((seat) => (blocked.includes(seat.id) ? { ...seat, cam: false, mic: false, stream: null } : seat)),
    results: snap.results && { ...snap.results, imposters: hide(snap.results.imposters), tally: hide(snap.results.tally) },
  };
}
