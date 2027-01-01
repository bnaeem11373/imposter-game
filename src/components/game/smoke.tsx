import type { ReactNode } from "react";

const base = import.meta.env.BASE_URL;
export const SMOKE_A = `${base}splash/smoke-a.webp`;
export const SMOKE_B = `${base}splash/smoke-b.webp`;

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
 * Smoke parts to show a secret. Crew and imposters get the same colors and timing,
 * so the light on a face never gives a role away.
 */
export function SmokeCard({ children, hold = false, compact = false }: { children: ReactNode; hold?: boolean; compact?: boolean }) {
  return (
    <div className={`smoke-card rounded-card border border-line ${hold ? "smoke-hold" : ""} ${compact ? "px-3 py-2" : "px-4 py-5"}`}>
      <i className="smoke-halo" />
      <div className="smoke-word">{children}</div>
      <span aria-hidden>
        <img src={SMOKE_A} alt="" className="puff puff-l" />
        <img src={SMOKE_A} alt="" className="puff puff-r" />
        <img src={SMOKE_B} alt="" className="puff puff-l puff-wide" />
        <img src={SMOKE_B} alt="" className="puff puff-r puff-wide" />
      </span>
    </div>
  );
}
