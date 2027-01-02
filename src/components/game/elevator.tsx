import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { t, type Lang } from "@/game/i18n";
import { hoodOf, type HoodId, type OutfitId } from "@/game/hoodies";
import { Hoodie } from "@/components/game/hoodie";
import { Fog, SmokeCard } from "@/components/game/smoke";
import { play } from "@/game/ambience";

type Rider = { name: string; hood: HoodId; outfit: OutfitId; id?: string };

const HUNT_MS = 3000;
const CAUGHT_MS = 2400;

function rowsOf<T>(people: T[]) {
  if (people.length <= 4) return [people];
  return [people.slice(4), people.slice(0, 4)];
}

function calm() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function LiftRoom() {
  return (
    <span className="lift-room" aria-hidden>
      <i className="lr-back" />
      <i className="lr-left" />
      <i className="lr-right" />
      <i className="lr-floor" />
      <i className="lr-ceiling" />
    </span>
  );
}

function LiftDoors() {
  return (
    <>
      <span className="lift-door lift-door-l" aria-hidden>
        <i className="door-window"><b className="door-rider" /></i>
      </span>
      <span className="lift-door lift-door-r" aria-hidden>
        <i className="door-window"><b className="door-rider" /></i>
      </span>
    </>
  );
}

/** Rolls down like a slot machine and lands one floor below where it started. */
function FloorReel({ floor, rolling }: { floor: number; rolling: boolean }) {
  if (!rolling) return <span className="lift-floor">{String(floor).padStart(2, "0")}</span>;
  const digits = Array.from({ length: 12 }, (_, index) => (floor + 11 - index) % 10);
  return (
    <span className="lift-floor lift-reels">
      <span>0</span>
      <span className="lift-reel">
        <span className="lift-strip">
          {digits.map((digit, index) => <b key={index}>{digit}</b>)}
        </span>
      </span>
    </span>
  );
}

/** Long words are set smaller, so the card never pushes the button off a small phone. */
const wordFit = (word: string | null | undefined) =>
  word && (word.length > 13 || word.split(" ").some((part) => part.length > 11)) ? "secret-long" : "";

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
  const car = useRef<HTMLDivElement>(null);
  const [stepFrom, setStepFrom] = useState(0);
  const gone = new Set(seen);
  const riding = players.filter((player) => !gone.has(player.name));
  const floor = Math.max(1, players.length - seen.length);
  const pose = phase === "ride" ? "lift-ride" : seen.length === 0 && phase === "pass" ? "lift-arrive" : "lift-open";
  const rows = rowsOf(riding);
  const hero = phase === "seen" ? players.find((player) => player.name === active) : undefined;

  useEffect(() => {
    if (phase === "ride") play("ride");
    else if (phase === "pass" && seen.length === 0) return play("arrive");
  }, [phase, seen.length]);

  const pick = (event: MouseEvent<HTMLButtonElement>, name: string) => {
    const box = car.current?.getBoundingClientRect();
    const own = event.currentTarget.getBoundingClientRect();
    setStepFrom(box ? own.left + own.width / 2 - (box.left + box.width / 2) : 0);
    onPick(name);
  };

  return (
    <section className={`lift lift-floor-gap flex min-h-0 flex-1 flex-col ${pose} ${phase === "seen" ? "lift-seen" : ""}`}>
      <div className="lift-readout" dir="ltr">
        <FloorReel key={`${phase}-${floor}`} floor={floor} rolling={phase === "ride"} />
        <span className="lift-floor-label">FL</span>
      </div>
      <p className="look-kicker mt-1 text-center">{phase === "ride" ? t(lang, "nextFloor") : t(lang, "whoOff")}</p>
      <div ref={car} className="lift-car mt-2 min-h-0 flex-1">
        <div className="lift-shake">
          <LiftRoom />
          <div className={`lift-crew ${riding.length > 4 ? "lift-stacked" : ""}`}>
            {rows.map((row, rowIndex) => (
              <div key={rowIndex} className="lift-row">
                {row.map((player) => {
                  const hood = hoodOf(player.hood);
                  const off = hero?.name === player.name;
                  return (
                    <button
                      key={player.name}
                      type="button"
                      disabled={phase !== "pass"}
                      onClick={(event) => pick(event, player.name)}
                      className={`lift-person ${off ? "hood-away" : ""}`}
                    >
                      <span className="hood-bob">
                        <Hoodie color={hood.hex} eye={hood.eye} outfit={player.outfit} />
                      </span>
                      <span dir="auto" className="lift-name">{player.name}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
        {hero ? <Hero hood={hero.hood} outfit={hero.outfit} from={stepFrom} /> : null}
        <Fog />
        <LiftDoors />
        {phase === "ride" ? (
          <span className="lift-travel" aria-hidden>
            {[0, 1, 2, 3, 4, 5].map((index) => <i key={index} style={{ animationDelay: `${0.42 + index * 0.31}s` }} />)}
            <b className="lift-seam" />
            <b className="lift-burst" />
          </span>
        ) : null}
        <span className="lift-frame" />
      </div>
      {phase === "seen" ? (
        <div className="mt-3 text-center">
          <p dir="auto" className="mb-2 text-sm font-bold">{active}</p>
          <SmokeCard>
            <p dir="auto" className={`secret-word ${imposter ? "" : wordFit(word)}`}>{imposter ? (lang === "en" ? t(lang, "imposter").toUpperCase() : t(lang, "imposter")) : word}</p>
            <p className="mt-2 text-sm text-muted">{imposter ? `${t(lang, "categoryLabel")}: ${category}` : category}</p>
          </SmokeCard>
          <p className="mt-2 text-sm text-muted">{t(lang, "quiet")}</p>
          <button type="button" onClick={onHide} className="mt-3 min-h-14 w-full rounded-card bg-primary px-4 text-lg font-semibold text-bg">
            {t(lang, "backToList")}
          </button>
        </div>
      ) : null}
    </section>
  );
}

function Hero({ hood, outfit, from }: { hood: HoodId; outfit: OutfitId; from: number }) {
  const paint = hoodOf(hood);
  useEffect(() => play("step"), []);
  return (
    <span className="hero" style={{ ["--from" as string]: `${from}px`, ["--paint" as string]: paint.hex }} aria-hidden>
      <i className="hero-pool" />
      <Hoodie color={paint.hex} eye={paint.eye} outfit={outfit} />
    </span>
  );
}

type Aim = { turn: number; reach: number; x: number };

export function RevealLift({
  title,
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
  title: string;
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
  const car = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<"hunt" | "caught" | "settled">("hunt");
  const [aims, setAims] = useState<Aim[]>([]);
  const [sweep, setSweep] = useState(20);
  const guilty = new Set(imposters.map((item) => item.trim().toLocaleLowerCase()));
  const isImposter = (player: Rider) =>
    [player.id, player.name].some((item) => !!item && guilty.has(item.trim().toLocaleLowerCase()));
  const culprits = players.filter(isImposter);
  const open = stage !== "hunt";
  const settled = stage === "settled";

  /* Work out where the lights must stop. Nothing on screen marks the imposter until they do. */
  const culpritKeys = players.map((player, index) => (isImposter(player) ? index : -1)).filter((index) => index >= 0).join(",");
  useLayoutEffect(() => {
    const el = car.current;
    if (!el) return;
    const aim = () => {
      const box = el.getBoundingClientRect();
      const next = culpritKeys.split(",").filter(Boolean).map((index) => {
        const own = el.querySelector(`[data-seat="${index}"]`)?.getBoundingClientRect();
        if (!own) return { turn: 0, reach: 1, x: 0 };
        const x = own.left + own.width / 2 - (box.left + box.width / 2);
        const y = own.bottom - box.top;
        return { turn: (-Math.atan2(x, y) * 180) / Math.PI, reach: Math.hypot(x, y) / box.height, x };
      });
      setAims(next);
      setSweep((Math.atan2(box.width * 0.4, box.height) * 180) / Math.PI);
    };
    aim();
    const watch = new ResizeObserver(aim);
    watch.observe(el);
    return () => watch.disconnect();
  }, [culpritKeys]);

  useEffect(() => {
    const stop = play("hunt");
    const quiet = calm();
    const hunt = setTimeout(() => {
      setStage(quiet ? "settled" : "caught");
      play(crewWins ? "crewWin" : "imposterWin");
    }, quiet ? 500 : HUNT_MS);
    const rest = quiet ? null : setTimeout(() => {
      setStage("settled");
      play("drop");
    }, HUNT_MS + CAUGHT_MS);
    return () => {
      stop();
      clearTimeout(hunt);
      if (rest) clearTimeout(rest);
    };
  }, [crewWins]);

  const aimA = aims[0] ?? { turn: 0, reach: 1, x: 0 };
  const aimB = aims[1] ?? aimA;

  return (
    <section
      className={`lift lift-reveal lift-${stage} flex min-h-0 flex-1 flex-col ${compact ? "lift-compact" : ""}`}
      style={{ ["--sweep" as string]: `${sweep}deg` }}
    >
      <h2 className={`reveal-title text-center font-extrabold ${compact ? "text-xl" : "text-3xl"} ${crewWins ? "text-good" : "text-danger"} ${open ? "reveal-in" : "invisible"}`}>{title}</h2>
      <div ref={car} className="lift-car mt-2 min-h-0 flex-1">
        <LiftRoom />
        <span className="lift-red" />
        {stage === "caught" && culprits[0] ? (
          <span className="lift-shadow" aria-hidden><Hoodie color="#000" eye="#ff4d6a" /></span>
        ) : null}
        <div className={`lift-crew ${players.length > 4 ? "lift-stacked" : ""}`}>
          {rowsOf(players.map((player, seat) => ({ player, seat }))).map((row, rowIndex) => (
            <div key={rowIndex} className="lift-row">
              {row.map(({ player, seat }) => {
                const hood = hoodOf(player.hood);
                const imp = open && isImposter(player);
                const alive = crewWins ? !imp : imp;
                return (
                  <div key={player.id ?? player.name} data-seat={seat} className={`lift-person ${settled && imp ? "hood-star" : ""} ${stage === "caught" ? (imp ? "hood-away" : "hood-shy") : ""}`}>
                    <span className={`${settled ? (alive ? "hood-step" : "hood-down") : "hood-bob"} ${settled && imp ? "hood-guilty" : ""}`}>
                      <Hoodie color={hood.hex} eye={settled && imp ? "#ff2048" : hood.eye} outfit={player.outfit} out={settled && !alive} />
                    </span>
                    <span dir="auto" className="lift-name">{player.name}</span>
                    {settled && imp ? <span className="lift-tag">{mark}</span> : null}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        {stage === "hunt" ? (
          <>
            <i className="hunt-dark" aria-hidden />
            {[aimA, aimB].flatMap((aim, index) =>
              ["hunt-lit", "hunt-haze"].map((layer) => (
                <i
                  key={`${index}-${layer}`}
                  aria-hidden
                  className={`hunt-beam ${layer} ${index === 0 ? "hunt-a" : aims.length > 1 ? "hunt-b" : "hunt-b hunt-lost"}`}
                  style={{ ["--turn" as string]: `${aim.turn}deg`, ["--reach" as string]: aim.reach } as CSSProperties}
                />
              )),
            )}
          </>
        ) : null}
        {stage === "caught" ? (
          <div className={`caught ${culprits.length > 1 ? "caught-pair" : ""}`} dir="ltr">
            {culprits.map((player, index) => (
              <span key={player.id ?? player.name} className="caught-one" style={{ ["--from" as string]: `${aims[index]?.x ?? 0}px` }}>
                <Hoodie color={hoodOf(player.hood).hex} eye="#ff2048" outfit={player.outfit} />
                <b dir="auto">{player.name}</b>
                <strong>{mark}</strong>
              </span>
            ))}
          </div>
        ) : null}
        <Fog />
        <LiftDoors />
        <span className="lift-frame" />
      </div>
      <div className={`${compact ? "mt-2" : "mt-3"} text-center ${open ? "" : "invisible"}`}>
        <div className={`${open ? "role-flip" : ""} rounded-card border bg-surface text-center ${crewWins ? "border-good" : "border-danger"} ${compact ? "px-3 py-2" : "px-4 py-4"}`}>
          {compact ? null : <p className="track-label text-xs text-muted">{wordLabel}</p>}
          <p dir="auto" className={`secret-word mt-1 ${wordFit(word)}`}>{word}</p>
          <p className={`${compact ? "" : "mt-2"} text-sm text-primary`}>{category}</p>
        </div>
        {children ? <div className={compact ? "mt-2" : "mt-3"}>{children}</div> : null}
      </div>
    </section>
  );
}

export function RoleLift({
  lang,
  floor,
  name,
  hood,
  outfit,
  imposter,
  word,
  category,
}: {
  lang: Lang;
  floor: number;
  name: string;
  hood: HoodId;
  outfit: OutfitId;
  imposter: boolean;
  word: string | null;
  category: string;
}) {
  const [open, setOpen] = useState(false);
  const known = imposter || !!word;
  useEffect(() => {
    setOpen(false);
    const id = setTimeout(() => {
      setOpen(true);
      play("opening");
    }, 800);
    return () => clearTimeout(id);
  }, [floor]);

  return (
    <section className={`lift lift-compact lift-role flex min-h-0 flex-1 flex-col ${open ? "lift-open lift-opening" : ""}`}>
      <div className="lift-readout" dir="ltr">
        <span className="lift-floor">{String(floor).padStart(2, "0")}</span>
        <span className="lift-floor-label">FL</span>
      </div>
      <div className="lift-car mt-1">
        <LiftRoom />
        {open ? <Hero hood={hood} outfit={outfit} from={0} /> : null}
        <span dir="auto" className="lift-name role-name">{name}</span>
        <Fog />
        <LiftDoors />
        <span className="lift-frame" />
      </div>
      <div className={`mt-2 text-center ${open ? "" : "invisible"}`}>
        {open ? (
          <SmokeCard key={known ? "known" : "wait"} hold={!known} compact>
            <p dir="auto" className={`secret-word ${imposter ? "" : wordFit(word)}`}>{imposter ? (lang === "en" ? t(lang, "imposter").toUpperCase() : t(lang, "imposter")) : (word ?? "…")}</p>
            <p className="text-xs text-muted">{imposter ? `${t(lang, "categoryLabel")}: ${category}` : category}</p>
          </SmokeCard>
        ) : (
          <div className="smoke-card rounded-card border border-line px-3 py-2"><p className="secret-word">…</p><p className="text-xs">…</p></div>
        )}
        {open && !known ? <p className="text-xs text-muted">{t(lang, "receiving")}</p> : null}
      </div>
    </section>
  );
}
