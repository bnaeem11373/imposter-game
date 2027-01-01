export function Hoodie({ color, eye, out = false, className }: { color: string; eye: string; out?: boolean; className?: string }) {
  const ink = "#05070c";
  return (
    <svg viewBox="0 0 120 230" className={className} aria-hidden>
      <ellipse cx="60" cy="220" rx="32" ry="6" fill="#000" opacity="0.45" />
      <path d="M40 176h16l3 32H38z" fill="#141b26" />
      <path d="M64 176h16l3 32H62z" fill="#0e141c" />
      <path d="M32 202h30v7a8 8 0 0 1-8 8H36a7 7 0 0 1-7-7z" fill={ink} />
      <path d="M60 202h30v7a8 8 0 0 1-8 8H64a7 7 0 0 1-7-7z" fill={ink} />
      <path d="M36 208h20" stroke={color} strokeWidth="3" strokeLinecap="round" />
      <path d="M66 208h20" stroke={color} strokeWidth="3" strokeLinecap="round" />
      <path d="M32 118c-18 10-24 40-14 62l18 6c-4-22 0-42 14-54z" fill={color} />
      <path d="M88 118c18 10 24 40 14 62l-18 6c4-22 0-42-14-54z" fill={color} />
      <path d="M26 172h16l3 12H24z" fill={ink} opacity="0.55" />
      <path d="M78 172h16l3 12H76z" fill={ink} opacity="0.55" />
      <path d="M30 98h60l4 12-6 24H32l-6-24z" fill={ink} />
      <path d="M22 114c2 22-2 46 10 68h56c12-22 8-46 10-68-12 16-64 16-76 0z" fill={color} />
      <path d="M32 170h56v12H32z" fill={ink} opacity="0.28" />
      <path d="M38 132c2 6 10 10 22 10s20-4 22-10v24c-8 10-36 10-44 0z" fill={ink} opacity="0.24" />
      <path d="M34 120c10 10 24 12 26 12" fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="3" strokeLinecap="round" />
      <path d="M50 112c-1 16 0 26 3 38" stroke={ink} strokeWidth="2" fill="none" />
      <path d="M70 112c1 16 0 26-3 38" stroke={ink} strokeWidth="2" fill="none" />
      <path d="M16 124C12 78 30 36 60 28c30 8 48 50 44 96-10-14-26-20-44-20s-34 6-44 20z" fill={color} />
      <path d="M32 118c6-30 16-46 28-48 12 2 22 18 28 48-10-10-22-14-28-14s-18 4-28 14z" fill={ink} />
      <ellipse cx="60" cy="90" rx="13" ry="15" fill="#020308" />
      {out ? (
        <g stroke="#ff4d6a" strokeWidth="3.4" strokeLinecap="round">
          <path d="M44 78l16 18M60 78l-16 18" />
          <path d="M60 78l16 18M76 78l-16 18" />
        </g>
      ) : (
        <>
          <rect className="hood-eye" x="49" y="86" width="8" height="3" rx="1.4" fill={eye} />
          <rect className="hood-eye" x="63" y="86" width="8" height="3" rx="1.4" fill={eye} />
        </>
      )}
      <path d="M34 64c10-24 20-34 30-36" fill="none" stroke="#fff" strokeOpacity="0.3" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
