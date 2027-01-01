import { useEffect, useRef } from "react";
import { Shuffle, X } from "lucide-react";
import { Hoodie } from "@/components/game/hoodie";
import { play } from "@/game/ambience";
import { HOODS, OUTFITS, hoodOf, type HoodId, type Look } from "@/game/hoodies";
import { outfitName, t, type Lang } from "@/game/i18n";

/** The dressing room: 25 outfits, each in every color that nobody else has. */
export function CharacterSheet({ lang, name, look, hood, taken, onChange, onClose }: {
  lang: Lang;
  name: string;
  look: Look;
  /** The color shown now, which the game may have picked. */
  hood: HoodId;
  taken: HoodId[];
  onChange: (next: Look) => void;
  onClose: () => void;
}) {
  const paint = hoodOf(hood);
  const chosen = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    // Newer browsers return a promise here, which React would take for a clean-up function.
    void chosen.current?.scrollIntoView({ block: "center" });
  }, []);

  const wear = (next: Look) => {
    if (next.outfit === look.outfit && (next.hood ?? hood) === hood) return;
    play("swap");
    onChange(next);
  };
  const surprise = () => {
    const outfits = OUTFITS.filter((id) => id !== look.outfit);
    const colors = HOODS.filter((item) => !taken.includes(item.id));
    wear({
      outfit: outfits[Math.floor(Math.random() * outfits.length)] ?? look.outfit,
      hood: colors[Math.floor(Math.random() * colors.length)]?.id ?? look.hood,
    });
  };

  return (
    <div className="fixed inset-0 z-40 grid place-items-center sheet-back p-4">
      <div role="dialog" aria-modal="true" aria-label={t(lang, "character")} className="sheet-card look-card flex w-full max-w-sm flex-col rounded-card border border-line bg-surface p-4">
        <div className="flex shrink-0 items-center justify-between gap-2">
          <h2 dir="auto" className="min-w-0 truncate text-xl font-bold text-primary">{name || t(lang, "character")}</h2>
          <button type="button" aria-label={t(lang, "close")} className="-me-2 grid size-11 shrink-0 place-items-center text-muted" onClick={onClose}><X className="size-5" /></button>
        </div>

        <div className="look-stage shrink-0" style={{ ["--paint" as string]: paint.hex }}>
          <span key={`${look.outfit}-${hood}`} className="look-star">
            <Hoodie color={paint.hex} eye={paint.eye} outfit={look.outfit} />
          </span>
          <button type="button" aria-label={t(lang, "surprise")} onClick={surprise} className="absolute end-2 top-2 grid size-11 place-items-center rounded-full border border-line bg-bg text-primary active:scale-95">
            <Shuffle className="size-4" />
          </button>
        </div>
        <p className="shrink-0 py-1 text-center text-base font-bold" aria-live="polite">{outfitName(lang, look.outfit)}</p>

        <div className="flex shrink-0 justify-between pb-2">
          {HOODS.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={taken.includes(item.id) && item.id !== hood}
              aria-pressed={item.id === hood}
              aria-label={item.id}
              onClick={() => wear({ ...look, hood: item.id })}
              className="grid h-11 min-w-0 flex-1 place-items-center disabled:opacity-20"
            >
              <span className={`size-7 rounded-full ${item.id === hood ? "ring-2 ring-fg ring-offset-2 ring-offset-surface" : ""}`} style={{ background: item.hex }} />
            </button>
          ))}
        </div>

        <div className="look-grid min-h-0 flex-1">
          {OUTFITS.map((id) => {
            const on = id === look.outfit;
            return (
              <button
                key={id}
                ref={on ? chosen : undefined}
                type="button"
                aria-pressed={on}
                aria-label={outfitName(lang, id)}
                onClick={() => wear({ ...look, outfit: id })}
                className={`look-pick rounded-card border ${on ? "border-primary bg-bg" : "border-line"}`}
              >
                <Hoodie color={paint.hex} eye={paint.eye} outfit={id} />
              </button>
            );
          })}
        </div>

        <button type="button" onClick={onClose} className="mt-3 min-h-12 w-full shrink-0 rounded-card bg-primary px-3 text-base font-semibold text-bg active:scale-95">{t(lang, "done")}</button>
      </div>
    </div>
  );
}
