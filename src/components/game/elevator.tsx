import { useEffect, useState, type ReactNode } from "react";
import { t, type Lang } from "@/game/i18n";
import { hoodOf, type HoodId } from "@/game/hoodies";
import { Hoodie } from "@/components/game/hoodie";
import { playArrive, playReveal, playRide } from "@/game/ambience";

type Rider = { name: string; hood: HoodId; id?: string };

function rowsOf<T>(people: T[]) {
  if (people.length <= 4) return [people];
  return [people.slice(4), people.slice(0, 4)];
}

export function Elevator({
  lang,
  players,
  seen,
  phase,
  active,
  imposter,
  word,
  category,
  onPick,
  onHide,
}: {
  lang: Lang;
  players: Rider[];
  seen: string[];
  phase: "pass" | "seen" | "ride";
  active: string;
  imposter: boolean;
  word: string;
  category: string;
  onPick: (name: string) => void;
  onHide: () => void;
}) {
  const gone = new Set(seen);
  const riding = players.filter((player) => !gone.has(player.name));
  const floor = String(Math.max(1, players.length - seen.length)).padStart(2, "0");
  const pose = phase === "ride" ? "lift-ride" : seen.length === 0 && phase === "pass" ? "lift-arrive" : "lift-open";
  const rows = rowsOf(riding);

  useEffect(() => {
    if (phase === "ride") playRide();
    else if (phase === "pass" && seen.length === 0) playArrive();
  }, [phase, seen.length]);

  return (
    <section className={`lift lift-floor-gap flex min-h-0 flex-1 flex-col ${pose} ${phase === "seen" ? "lift-seen" : ""}`}>
      <div className="lift-readout" dir="ltr">
        <span className="lift-floor">{floor}</span>
        <span className="lift-floor-label">FL</span>
      </div>
      <p className="look-kicker mt-1 text-center">{phase === "ride" ? t(lang, "nextFloor") : t(lang, "whoOff")}</p>
      <div className="lift-car mt-2 min-h-0 flex-1">
        <div className="lift-hall" />
        <div className="lift-shaft" />
        <div className="lift-lamp" />
        <div className={`lift-crew ${riding.length > 4 ? "lift-stacked" : ""}`}>
          {rows.map((row, rowIndex) => (
            <div key={rowIndex} className="lift-row">
              {row.map((player) => {
                const hood = hoodOf(player.hood);
                const off = phase === "seen" && player.name === active;
                const waiting = phase !== "pass";
                return (
                  <button
                    key={player.name}
                    type="button"
                    disabled={waiting}
                    onClick={() => onPick(player.name)}
                    className={`lift-person ${off ? "hood-out" : ""} ${waiting && !off ? "hood-wait" : ""}`}
                  >
                    <span className="hood-bob">
                      <Hoodie color={hood.hex} eye={hood.eye} />
                    </span>
                    <span dir="auto" className="lift-name">{player.name}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <span className="lift-door lift-door-l" />
        <span className="lift-door lift-door-r" />
        <span className="lift-frame" />
      </div>
      {phase === "seen" ? (
        <div className="mt-3 text-center">
          <p dir="auto" className="text-sm font-bold">{active}</p>
          <div className="role-flip mt-2 rounded-card border border-line bg-surface px-4 py-5">
            {imposter ? (
              <>
                <p dir="auto" className="secret-word secret-hot text-danger">{lang === "en" ? t(lang, "imposter").toUpperCase() : t(lang, "imposter")}</p>
                <p className="mt-2 text-sm text-muted">{t(lang, "categoryLabel")}: {category}</p>
              </>
            ) : (
              <>
                <p dir="auto" className="secret-word">{word}</p>
                <p className="mt-2 text-sm text-muted">{category}</p>
              </>
            )}
          </div>
          <p className="mt-2 text-sm text-muted">{t(lang, "quiet")}</p>
          <button type="button" onClick={onHide} className="mt-3 min-h-14 w-full rounded-card bg-primary px-4 text-lg font-semibold text-bg">
            {t(lang, "backToList")}
          </button>
        </div>
      ) : null}
    </section>
  );
}

export function RevealLift({
  players,
  imposters,
  crewWins,
  word,
  category,
  wordLabel,
  mark,
  compact = false,
  children,
}: {
  players: Rider[];
  imposters: string[];
  crewWins: boolean;
  word: string;
  category: string;
  wordLabel: string;
  mark: string;
  compact?: boolean;
  children?: ReactNode;
}) {
  const [floor, setFloor] = useState(1);
  const [open, setOpen] = useState(false);
  const guilty = new Set(imposters.map((item) => item.trim().toLocaleLowerCase()));

  useEffect(() => {
    playRide();
    const start = performance.now();
    let frame = 0;
    let revealed = false;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 3000);
      const next = Math.min(13, 1 + Math.floor(t * 12));
      setFloor((cur) => (cur === next ? cur : next));
      if (t < 1) frame = requestAnimationFrame(tick);
      else if (!revealed) {
        revealed = true;
        setOpen(true);
        playReveal();
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section className={`lift flex min-h-0 flex-1 flex-col ${compact ? "lift-compact" : ""} ${open ? "lift-open lift-reveal" : "lift-climb"}`}>
      <div className="lift-readout" dir="ltr">
        <span className="lift-floor">{String(floor).padStart(2, "0")}</span>
        <span className="lift-floor-label">FL</span>
      </div>
      <div className="lift-car mt-2 min-h-0 flex-1">
        <div className="lift-hall" />
        <div className="lift-shaft" />
        <div className="lift-lamp" />
        <div className={`lift-crew ${players.length > 4 ? "lift-stacked" : ""}`}>
          {rowsOf(players).map((row, rowIndex) => (
            <div key={rowIndex} className="lift-row">
              {row.map((player, index) => {
                const hood = hoodOf(player.hood);
                const keys = [player.id, player.name].filter((item): item is string => !!item).map((item) => item.trim().toLocaleLowerCase());
                const imp = keys.some((key) => guilty.has(key));
                const alive = crewWins ? !imp : imp;
                return (
                  <div key={`${player.id ?? player.name}-${index}`} className={`lift-person ${imp ? "hood-star" : ""}`}>
                    <span className={`${open ? (alive ? "hood-step" : "hood-down") : "hood-bob"} ${imp ? "hood-guilty" : ""}`}>
                      <Hoodie color={hood.hex} eye={hood.eye} out={open && !alive} />
                    </span>
                    <span dir="auto" className="lift-name">{player.name}</span>
                    {open && imp ? <span className="lift-tag">{mark}</span> : null}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <span className="lift-door lift-door-l" />
        <span className="lift-door lift-door-r" />
        <span className="lift-frame" />
      </div>
      {open ? (
        <div className={`${compact ? "mt-2" : "mt-3"} text-center`}>
          <div className={`role-flip rounded-card border bg-surface text-center ${crewWins ? "border-good" : "border-danger"} ${compact ? "px-3 py-2" : "px-4 py-4"}`}>
            {compact ? null : <p className="track-label text-xs text-muted">{wordLabel}</p>}
            <p dir="auto" className="secret-word mt-1">{word}</p>
            <p className={`${compact ? "" : "mt-2"} text-sm text-primary`}>{category}</p>
          </div>
          {children ? <div className={compact ? "mt-2" : "mt-3"}>{children}</div> : null}
        </div>
      ) : null}
    </section>
  );
}

export function RoleLift({
  lang,
  floor,
  name,
  hood,
  imposter,
  word,
  category,
}: {
  lang: Lang;
  floor: number;
  name: string;
  hood: HoodId;
  imposter: boolean;
  word: string | null;
  category: string;
}) {
  const [open, setOpen] = useState(false);
  const paint = hoodOf(hood);
  useEffect(() => {
    playRide();
    setOpen(false);
    const id = setTimeout(() => {
      setOpen(true);
      playReveal();
    }, 800);
    return () => clearTimeout(id);
  }, [floor]);

  return (
    <section className={`lift lift-compact lift-role flex min-h-0 flex-1 flex-col ${open ? "lift-open lift-reveal" : ""}`}>
      <div className="lift-readout" dir="ltr">
        <span className="lift-floor">{String(floor).padStart(2, "0")}</span>
        <span className="lift-floor-label">FL</span>
      </div>
      <div className="lift-car mt-1">
        <div className="lift-hall" />
        <div className="lift-shaft" />
        <div className="lift-lamp" />
        <div className="lift-crew">
          <div className="lift-row">
            <div className="lift-person">
              <span className={open ? "hood-step" : "hood-bob"}>
                <Hoodie color={paint.hex} eye={paint.eye} />
              </span>
              <span dir="auto" className="lift-name">{name}</span>
            </div>
          </div>
        </div>
        <span className="lift-door lift-door-l" />
        <span className="lift-door lift-door-r" />
        <span className="lift-frame" />
      </div>
      {open ? (
        <div className="role-flip mt-2 text-center">
          {imposter ? (
            <p dir="auto" className="secret-word text-danger">{lang === "en" ? t(lang, "imposter").toUpperCase() : t(lang, "imposter")}</p>
          ) : word ? (
            <p dir="auto" className="secret-word">{word}</p>
          ) : (
            <p className="text-sm text-muted">{t(lang, "receiving")}</p>
          )}
          <p className="text-xs text-muted">{imposter ? `${t(lang, "categoryLabel")}: ${category}` : category}</p>
        </div>
      ) : null}
    </section>
  );
}
