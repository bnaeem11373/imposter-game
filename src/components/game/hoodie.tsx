import { Hood, OUTFIT_ART } from "@/components/game/outfits";
import type { OutfitId } from "@/game/hoodies";

export function Hoodie({ color, eye, outfit = "hoodie", out = false, className }: { color: string; eye: string; outfit?: OutfitId; out?: boolean; className?: string }) {
  const ink = "#05070c";
  const art = OUTFIT_ART[outfit];
  const gap = art.eyes ?? 0;
  return (
    <svg viewBox="0 0 120 230" className={className} aria-hidden>
      <ellipse cx="60" cy="220" rx="32" ry="6" fill="#000" opacity="0.45" />
      {art.back?.({ color })}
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
      {art.chest ? art.chest({ color }) : (
        <>
          <path d="M50 112c-1 16 0 26 3 38" stroke={ink} strokeWidth="2" fill="none" />
          <path d="M70 112c1 16 0 26-3 38" stroke={ink} strokeWidth="2" fill="none" />
        </>
      )}
      {art.head ? art.head({ color }) : <Hood color={color} />}
      {art.top?.({ color })}
      {out ? (
        <g stroke="#ff4d6a" strokeWidth="3.4" strokeLinecap="round">
          <path d={`M${44 - gap} 78l16 18M${60 - gap} 78l-16 18`} />
          {art.patch ? null : <path d={`M${60 + gap} 78l16 18M${76 + gap} 78l-16 18`} />}
        </g>
      ) : (
        <>
          <rect className="hood-eye" x={49 - gap} y="86" width="8" height="3" rx="1.4" fill={eye} />
          {art.patch ? null : <rect className="hood-eye" x={63 + gap} y="86" width="8" height="3" rx="1.4" fill={eye} />}
        </>
      )}
    </svg>
  );
}
