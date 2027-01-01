import { useEffect } from "react";
import { Ghost } from "@/components/game/ghost";
import { Hoodie } from "@/components/game/hoodie";
import { Fog } from "@/components/game/smoke";
import { play } from "@/game/ambience";
import { HOODS } from "@/game/hoodies";

export const INTRO_MS = 4000;
export const INTRO_OUT_MS = 450;

const CAST = [HOODS[0], HOODS[1], HOODS[2], HOODS[3], HOODS[4]];
const FAKE = 3;

/** Doors part, eyes light up one by one, the ghost flies through, and one of them is not like the others. */
/** The shut doors. A phone stays silent until it is touched, so the show waits for a tap. */
export function IntroDoors({ label, onEnter }: { label: string | null; onEnter: () => void }) {
  return (
    <button type="button" className="splash splash-wait" disabled={!label} onClick={onEnter}>
      <span className="in-door in-door-l" />
      <span className="in-door in-door-r" />
      {label ? (
        <span className="in-call">
          <span className="in-call-light"><i /></span>
          <span className="in-call-label">{label}</span>
        </span>
      ) : null}
    </button>
  );
}

export function Intro({ out, onSkip }: { out: boolean; onSkip: () => void }) {
  useEffect(() => play("intro"), []);
  return (
    <button type="button" aria-label="Skip" className={`splash ${out ? "splash-out" : ""}`} onClick={onSkip}>
      <span className="in-cam">
        <span className="in-back" />
        <span className="in-rays" />
        <span className="in-crew" dir="ltr">
          {CAST.map((hood, index) => (
            <span key={hood.id} className={`in-one ${index === FAKE ? "in-fake" : ""}`} style={{ ["--i" as string]: index }}>
              <Hoodie color={hood.hex} eye={hood.eye} className="in-lit" />
              <Hoodie color="#0a1422" eye={hood.eye} className="in-dark" />
            </span>
          ))}
        </span>
        <Fog />
        <span className="in-ghost">
          <span className="in-float">
            <Ghost />
          </span>
        </span>
      </span>
      <span className="in-title">
        <h1 className="splash-word" dir="ltr" aria-label="IMPOSTER">
          {"IMPOSTER".split("").map((letter, index) => (
            <span key={index} aria-hidden className={index === 3 ? "in-spy" : ""} style={{ ["--i" as string]: index }}>
              {letter}
            </span>
          ))}
        </h1>
        <p className="splash-tag" dir="ltr">FIND THE FAKE</p>
      </span>
      <span className="in-door in-door-l" />
      <span className="in-door in-door-r" />
      <span className="in-seam" />
      <span className="in-flash" />
    </button>
  );
}
