import { useEffect, useRef, useState } from "react";
import { Ghost } from "@/components/game/ghost";
import { Hoodie } from "@/components/game/hoodie";
import { play } from "@/game/ambience";
import { hoodOf, type HoodId, type OutfitId } from "@/game/hoodies";

const DRIFT_MS = 6000;

/** Everyone stands around the clock while the ghost drifts from player to player. */
export function GhostCircle({ players, first, left, total, label }: { players: { name: string; hood: HoodId; outfit: OutfitId }[]; first: string; left: number; total: number; label: string }) {
  const start = Math.max(0, players.findIndex((player) => player.name === first));
  const ring = [...players.slice(start), ...players.slice(0, start)];
  const [haunt, setHaunt] = useState(0);
  const count = ring.length;
  useEffect(() => {
    const id = setInterval(() => {
      setHaunt((cur) => (cur + 1 + Math.floor(Math.random() * Math.max(1, count - 1))) % count);
    }, DRIFT_MS);
    return () => clearInterval(id);
  }, [count]);

  const last = useRef(0);
  useEffect(() => {
    if (haunt === last.current) return;
    last.current = haunt;
    play("drift");
  }, [haunt]);

  const spot = (index: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    return { x: Math.cos(angle), y: Math.sin(angle) };
  };
  const at = spot(haunt);
  const urgent = left <= 10_000;
  const share = total > 0 ? Math.min(1, Math.max(0, left / total)) : 0;

  return (
    <div className={`circle ${urgent ? "circle-urgent" : ""}`} dir="ltr">
      <div className="circle-stage">
        <span className="circle-glow" />
        <svg viewBox="0 0 200 200" className="circle-timer" aria-hidden>
          <circle cx="100" cy="100" r="90" className="circle-track" />
          <circle cx="100" cy="100" r="90" className="circle-left" pathLength="100" style={{ strokeDashoffset: 100 - share * 100 }} />
        </svg>
        <p className={`clock circle-clock ${urgent ? "clock-urgent text-danger" : ""}`}>{label}</p>
        <span className="circle-ghost" style={{ ["--x" as string]: at.x, ["--y" as string]: at.y, ["--side" as string]: at.x < -0.1 ? -1 : 1 }}>
          <span className="in-float">
            <Ghost />
          </span>
        </span>
        {ring.map((player, index) => {
          const paint = hoodOf(player.hood);
          const { x, y } = spot(index);
          return (
            <span key={player.name} className={`circle-one ${index === haunt ? "circle-haunted" : ""}`} style={{ ["--x" as string]: x, ["--y" as string]: y }}>
              <Hoodie color={paint.hex} eye={paint.eye} outfit={player.outfit} />
              <span dir="auto" className="circle-name">{player.name}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
