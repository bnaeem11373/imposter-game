import { useEffect, useState, type ReactNode } from "react";
import { AgreeLine } from "@/components/game/safety";
import { EllipsisVertical, Plus, Share, SquarePlus, X } from "lucide-react";
import { GoogleButton } from "@/components/game/friends-page";
import { Hoodie } from "@/components/game/hoodie";
import { play } from "@/game/ambience";
import { HOODS, type OutfitId } from "@/game/hoodies";
import { t, type Key, type Lang } from "@/game/i18n";

type Phone = "iphone" | "android";

const ICON = `${import.meta.env.BASE_URL}apple-touch-icon.png?v=5`;
const CAST: OutfitId[] = ["pirate", "robot", "king"];
const STEPS: Record<Phone, { icon: ReactNode; title: Key; more: Key }[]> = {
  iphone: [
    { icon: <Share className="size-5" />, title: "iosShare", more: "iosShareMore" },
    { icon: <SquarePlus className="size-5" />, title: "iosAdd", more: "iosAddMore" },
    { icon: <Plus className="size-5" />, title: "iosDone", more: "openFromIcon" },
  ],
  android: [
    { icon: <EllipsisVertical className="size-5" />, title: "droidMenu", more: "droidMenuMore" },
    { icon: <SquarePlus className="size-5" />, title: "droidAdd", more: "droidAddMore" },
    { icon: <Plus className="size-5" />, title: "droidDone", more: "openFromIcon" },
  ],
};

export function isIphone() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

/** How to put the game on the home screen, and why to sign in. Inside the installed game only the tip is left. */
export function HomeGuide({ lang, steps, signedIn, onAdd, onSignIn, onClose }: {
  lang: Lang;
  steps: boolean;
  signedIn: boolean;
  /** Set when the browser can add the game by itself. */
  onAdd?: () => void;
  onSignIn: () => void;
  onClose: () => void;
}) {
  const [phone, setPhone] = useState<Phone>(() => (/Android/.test(navigator.userAgent) ? "android" : "iphone"));
  // An iPhone keeps the home screen game apart from Safari, so a login made here would not be there.
  const later = steps && isIphone();
  const title = t(lang, steps ? "guideTitle" : "tipTitle");
  useEffect(() => { play("swap"); }, []);

  return (
    <div className="fixed inset-0 z-40 grid place-items-center sheet-back p-4">
      <div role="dialog" aria-modal="true" aria-label={title} className="sheet-card w-full max-w-sm rounded-card border border-line bg-surface p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-primary">{title}</h2>
          <button type="button" aria-label={t(lang, "close")} className="-me-2 grid size-11 shrink-0 place-items-center text-muted" onClick={onClose}><X className="size-5" /></button>
        </div>

        {steps ? (
          <>
            <div className="guide-home" dir="ltr" aria-hidden>
              {Array.from({ length: 8 }, (_, index) => index === 5
                ? <span key={index} className="guide-app look-drop"><img src={ICON} alt="" /><b>Imposter</b></span>
                : <span key={index} className="guide-app"><i /><em /></span>)}
            </div>
            {onAdd ? (
              <button type="button" className="mt-3 min-h-12 w-full rounded-card bg-primary px-4 text-base font-semibold text-bg active:scale-95" onClick={onAdd}>{t(lang, "addNow")}</button>
            ) : (
              <>
                <div className="mt-3 grid grid-cols-2 gap-2" dir="ltr">
                  {(["iphone", "android"] as const).map((id) => (
                    <button key={id} type="button" aria-pressed={phone === id} onClick={() => setPhone(id)} className={`min-h-11 rounded-card border text-sm font-semibold ${phone === id ? "border-primary bg-bg text-primary" : "border-line text-muted"}`}>{id === "iphone" ? "iPhone" : "Android"}</button>
                  ))}
                </div>
                <ol className="mt-3 flex flex-col gap-2">
                  {STEPS[phone].map((step, index) => (
                    <li key={step.title} className="flex items-center gap-3">
                      <span className="relative grid size-11 shrink-0 place-items-center rounded-card border border-line bg-bg text-primary">
                        {step.icon}
                        <span className="absolute -start-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-primary text-[11px] font-bold leading-none text-bg">{index + 1}</span>
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">{t(lang, step.title)}</span>
                        <span className="block text-xs text-muted">{t(lang, step.more)}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </>
        ) : null}

        {signedIn ? null : (
          <div className={steps ? "mt-3 flex items-center gap-3 rounded-card border border-primary bg-bg px-3 py-2" : "mt-1"}>
            <span className={`flex shrink-0 items-end justify-center ${steps ? "" : "guide-cast"}`} aria-hidden>
              {(steps ? CAST.slice(0, 1) : CAST).map((outfit, index) => {
                const paint = HOODS[[5, 0, 4][index]!]!;
                return <Hoodie key={outfit} color={paint.hex} eye={paint.eye} outfit={outfit} className={steps ? "h-16" : "h-full"} />;
              })}
            </span>
            <p className={`text-sm leading-relaxed ${steps ? "" : "my-3 text-center"}`}>
              {steps ? <b className="text-primary">{t(lang, "tip")} </b> : null}
              {t(lang, "tipCharacter")}{later ? ` ${t(lang, "tipLater")}` : ""}
            </p>
          </div>
        )}
        {!signedIn && !later ? <div className="mt-3 flex flex-col gap-2"><GoogleButton lang={lang} onSignIn={onSignIn} /><AgreeLine lang={lang} text="agreeSign" /></div> : null}
        <button type="button" className={`mt-3 min-h-12 w-full rounded-card px-4 text-base font-semibold active:scale-95 ${later || (signedIn && !onAdd) ? "bg-primary text-bg" : "border border-line text-fg"}`} onClick={onClose}>{t(lang, steps ? "gotIt" : "notNow")}</button>
      </div>
    </div>
  );
}
