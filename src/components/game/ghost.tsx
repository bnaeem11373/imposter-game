import { useId } from "react";

/** The ghost wears the same hoodie as the players, so the whole cast matches. */
export function Ghost({ className = "" }: { className?: string }) {
  const id = useId();
  const cloth = `${id}-cloth`;
  const veil = `${id}-veil`;
  const ink = "#05070c";
  return (
    <svg viewBox="0 0 120 280" className={`ghost ${className}`} aria-hidden>
      <defs>
        <linearGradient id={cloth} gradientUnits="userSpaceOnUse" x1="60" y1="28" x2="60" y2="256">
          <stop offset="0" stopColor="#f6faff" />
          <stop offset="0.38" stopColor="#c5d6ff" />
          <stop offset="0.68" stopColor="#a8b8ff" />
          <stop offset="0.86" stopColor="#c4a6ff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#c4a6ff" stopOpacity="0.1" />
        </linearGradient>
        <linearGradient id={veil} gradientUnits="userSpaceOnUse" x1="60" y1="140" x2="60" y2="276">
          <stop offset="0" stopColor="#8fa6ff" />
          <stop offset="0.6" stopColor="#a78bfa" stopOpacity="0.6" />
          <stop offset="1" stopColor="#7dd3fc" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path className="ghost-veil" d="M20 148c-8 24-4 46 5 58 2-7 6-9 10-6-1 18 7 32 15 40 1-6 4-8 7-6 1 16 3 28-9 42 22-8 28-28 24-42 4 0 7 2 8 7 9-10 14-25 12-41 4-1 7 2 8 7 10-14 12-36 2-59z" fill={`url(#${veil})`} />
      <path className="ghost-arm ghost-arm-l" d="M32 118c-20 11-29 40-23 64 3 7 8 6 10-1 2 7 7 7 9 0-3-21 3-41 14-53z" fill={`url(#${cloth})`} />
      <path className="ghost-arm ghost-arm-r" d="M88 118c20 11 29 40 23 64-3 7-8 6-10-1-2 7-7 7-9 0 3-21-3-41-14-53z" fill={`url(#${cloth})`} />
      <path d="M30 98h60l4 12-6 24H32l-6-24z" fill="#33437f" />
      <path className="ghost-robe" d="M22 114c2 20 0 40-4 62 0 12 6 17 10 10 3-6 7-5 9 2 3 15 8 24 12 16 2-6 6-5 8 2 3 18 1 32-7 48 19-12 24-31 22-48 1-7 5-8 7-2 4 8 9-1 12-16 2-7 6-8 9-2 4 7 9 2 7-10-5-20-6-42-9-62-12 16-64 16-76 0z" fill={`url(#${cloth})`} />
      <path d="M38 134c2 6 10 10 22 10s20-4 22-10v24c-8 10-36 10-44 0z" fill="#4a5fb0" opacity="0.28" />
      <path d="M50 112c-1 16 0 24 3 36M70 112c1 16 0 24-3 36" fill="none" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M16 124C12 78 30 36 60 28c30 8 48 50 44 96-10-14-26-20-44-20s-34 6-44 20z" fill={`url(#${cloth})`} />
      <path d="M32 118c6-30 16-46 28-48 12 2 22 18 28 48-10-10-22-14-28-14s-18 4-28 14z" fill={ink} />
      <ellipse cx="60" cy="90" rx="13" ry="15" fill="#020308" />
      <ellipse cx="51" cy="89" rx="9" ry="7" fill="#38bdf8" opacity="0.28" />
      <ellipse cx="69" cy="89" rx="9" ry="7" fill="#38bdf8" opacity="0.28" />
      <g transform="rotate(14 51.5 89)"><ellipse className="hood-eye" cx="51.5" cy="89" rx="5" ry="3.1" fill="#9ff3ff" /></g>
      <g transform="rotate(-14 68.5 89)"><ellipse className="hood-eye" cx="68.5" cy="89" rx="5" ry="3.1" fill="#9ff3ff" /></g>
      <path d="M34 64c10-24 20-34 30-36" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
