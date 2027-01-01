import { useEffect, type ReactNode } from "react";
import { play } from "@/game/ambience";

const base = import.meta.env.BASE_URL;
export const SMOKE_A = `${base}splash/smoke-a.webp`;
const SMOKE_B = `${base}splash/smoke-b.webp`;

/** Fog that hugs the floor of whatever it sits in. */
export function Fog() {
  return (
    <span className="fog" aria-hidden>
      <img src={SMOKE_B} alt="" className="fog-l" />
      <img src={SMOKE_B} alt="" className="fog-r" />
    </span>
  );
}

/**
 * The elevator's fog fills the card and drifts off to show a secret. Crew and imposters get the
 * same colors, timing and sound, so neither the light on a face nor the speaker gives a role away.
 */
export function SmokeCard({ children, hold = false, compact = false }: { children: ReactNode; hold?: boolean; compact?: boolean }) {
  useEffect(() => (hold ? undefined : play("smoke")), [hold]);
  return (
    <div className={`smoke-card rounded-card border border-line ${hold ? "smoke-hold" : ""} ${compact ? "px-3 py-2" : "px-4 py-5"}`}>
      <i className="smoke-halo" />
      <div className="smoke-word">{children}</div>
      <Fog />
      <span className="veil" aria-hidden>
        {[0, 1, 2].map((row) => (
          <span key={row} className="veil-row">
            <img src={SMOKE_B} alt="" className="fog-l" />
            <img src={SMOKE_B} alt="" className="fog-r" />
          </span>
        ))}
      </span>
    </div>
  );
}
