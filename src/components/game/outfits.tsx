import type { ReactNode } from "react";
import type { OutfitId } from "@/game/hoodies";

/*
 * Every outfit is drawn on the same body, in a 120 x 230 box, and worn in the player's own color.
 * back: behind the body. chest: over the torso. head: replaces the hood. top: over the head and face.
 * eyes: how far apart the eyes sit, so they land in the sockets of masks.
 */
type Paint = { color: string };
export type Outfit = {
  back?: (p: Paint) => ReactNode;
  chest?: (p: Paint) => ReactNode;
  head?: (p: Paint) => ReactNode;
  top?: (p: Paint) => ReactNode;
  eyes?: number;
  /** Wears a patch over one eye. */
  patch?: boolean;
};

const INK = "#05070c";
const BONE = "#f3eddc";
const GOLD = "#fcd34d";
const DARK_GOLD = "#b7791f";
const STEEL = "#b9c5d6";
const IRON = "#6b7a90";
const HOOD = "M16 124C12 78 30 36 60 28c30 8 48 50 44 96-10-14-26-20-44-20s-34 6-44 20z";
const FACE = "M32 118c6-30 16-46 28-48 12 2 22 18 28 48-10-10-22-14-28-14s-18 4-28 14z";
const WRAP = "M22 92C18 52 36 30 60 30s42 22 38 62c-2 22-20 32-38 32S24 114 22 92z";

/** Draws one side and its mirror image. */
function Pair({ children }: { children: ReactNode }) {
  return (
    <>
      <g>{children}</g>
      <g transform="matrix(-1 0 0 1 120 0)">{children}</g>
    </>
  );
}

const Belly = ({ fill = "#fff", opacity = 0.55 }: { fill?: string; opacity?: number }) => <ellipse cx="60" cy="156" rx="21" ry="24" fill={fill} opacity={opacity} />;

export function Hood({ color }: Paint) {
  return (
    <>
      <path d={HOOD} fill={color} />
      <path d={FACE} fill={INK} />
      <ellipse cx="60" cy="90" rx="13" ry="15" fill="#020308" />
      <path d="M34 64c10-24 20-34 30-36" fill="none" stroke="#fff" strokeOpacity="0.3" strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

const Star = ({ x, y, r, fill }: { x: number; y: number; r: number; fill: string }) => (
  <path transform={`translate(${x} ${y}) scale(${r / 10})`} d="M0-10 2.9-3.6 9.8-3 4.6 1.6 6.1 8.3 0 4.8-6.1 8.3-4.6 1.6-9.8-3-2.9-3.6z" fill={fill} />
);

export const OUTFIT_ART: Record<OutfitId, Outfit> = {
  hoodie: {},

  cat: {
    back: ({ color }) => (
      <>
        <path d="M86 180c26 4 30-22 20-34-5-6-1-13 5-9" fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" />
        <Pair>
          <path d="M20 74 17 15c13 3 26 12 34 24z" fill={color} />
          <path d="M25 58 23 25c7 3 14 9 18 15z" fill="#ffb3c7" />
        </Pair>
      </>
    ),
    top: () => (
      <>
        <path d="M56 97h8l-4 5z" fill="#ffb3c7" />
        <Pair><path d="M46 99 28 95M46 103l-17 4" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></Pair>
      </>
    ),
    chest: () => (
      <>
        <path d="M34 126c14 10 38 10 52 0" fill="none" stroke="#e11d48" strokeWidth="6" strokeLinecap="round" />
        <circle cx="60" cy="140" r="7" fill={GOLD} />
        <path d="M54 139h12M60 141v5" stroke={DARK_GOLD} strokeWidth="2" />
      </>
    ),
  },

  bunny: {
    back: ({ color }) => (
      <>
        <Pair>
          <path d="M28 60C12 40 8 12 18 4c12-4 28 16 34 42z" fill={color} />
          <path d="M31 50C21 34 16 18 21 12c8 3 17 18 22 32z" fill="#ffc4d6" />
        </Pair>
      </>
    ),
    chest: () => <Belly />,
    top: () => (
      <>
        <path d="M56 97h8l-4 4z" fill="#ffc4d6" />
        <path d="M55 103h4.5v8H56zM60.5 103H65l-1 8h-3.500z" fill="#fff" />
        <Pair><circle cx="41" cy="102" r="4.5" fill="#ffc4d6" opacity="0.7" /></Pair>
      </>
    ),
  },

  bear: {
    back: ({ color }) => (
      <Pair>
        <circle cx="27" cy="43" r="16" fill={color} />
        <circle cx="27" cy="43" r="8.5" fill="#f5d6b4" />
      </Pair>
    ),
    chest: () => <><Belly fill="#f5d6b4" opacity={0.9} /><path d="M52 152q8 8 16 0" fill="none" stroke="#8a5a34" strokeWidth="2.5" strokeLinecap="round" /></>,
    top: () => (
      <>
        <ellipse cx="60" cy="104" rx="15" ry="10.5" fill="#f5d6b4" />
        <path d="M54 98.500h12l-3.5 5h-5z" fill={INK} />
        <path d="M60 103v4m-5 2q5 3 5-2 0 5 5 2" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      </>
    ),
  },

  frog: {
    head: ({ color }) => (
      <>
        <path d="M10 88c0-28 22-44 50-44s50 16 50 44c0 24-22 36-50 36S10 112 10 88z" fill={color} />
        <Pair>
          <circle cx="32" cy="38" r="18" fill={color} />
          <circle cx="32" cy="37" r="12" fill="#fff" />
          <circle cx="35" cy="38" r="6.5" fill={INK} />
          <circle cx="37" cy="35" r="2" fill="#fff" />
          <circle cx="23" cy="100" r="5" fill="#ff8fa9" opacity="0.8" />
        </Pair>
        <path d="M32 90c0-14 12-21 28-21s28 7 28 21-12 15-28 15-28-1-28-15z" fill={INK} />
        <path d="M34 112c16 8 36 8 52 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      </>
    ),
    chest: () => <Belly fill="#f6ffd6" opacity={0.75} />,
  },

  shark: {
    back: ({ color }) => <path d="M84 182c12 2 24-4 30-18 2 12-2 18-8 22 6 2 8 8 8 16-12-8-22-10-32-10z" fill={color} />,
    head: ({ color }) => (
      <>
        <path d="M44 44C46 22 58 6 82 1c-8 14-6 28 2 48z" fill={color} />
        <path d="M70 14c-6 8-6 20-2 30" fill="none" stroke={INK} strokeOpacity="0.25" strokeWidth="3" strokeLinecap="round" />
        <Hood color={color} />
        <Pair>
          <path d="M32 118l11-9-7-7 10-4-5-9 8-5-2-6 7 2 1-7 4 6 1-9C48 72 38 88 32 118z" fill="#fff" />
          <path d="M22 92l7 4M21 101l7 4M21 110l6 3" stroke={INK} strokeOpacity="0.5" strokeWidth="2.5" strokeLinecap="round" />
        </Pair>
      </>
    ),
    chest: () => <Belly opacity={0.8} />,
  },

  dino: {
    back: ({ color }) => (
      <>
        <path d="M104 152l6-12 5 13zM108 166l12-4-4 13zM100 180l12 2-7 10z" fill="#fde68a" />
        <path d="M76 190c30 6 42-16 36-46-6 14-14 20-28 20z" fill={color} />
      </>
    ),
    head: ({ color }) => (
      <>
        <path d="M50 36 60 3l10 33zM30 52 26 17l22 19zM90 52l4-35-22 19zM17 82 3 54l24 4zM103 82l14-28-24 4z" fill="#fde68a" />
        <Hood color={color} />
        <Pair><path d="M38 112l5-9 4 7zM50 107l3.5-7 3.5 6z" fill="#fff" /><circle cx="31" cy="76" r="2.5" fill={INK} opacity="0.4" /><circle cx="25" cy="88" r="3" fill={INK} opacity="0.4" /></Pair>
      </>
    ),
    chest: () => <><Belly fill="#fde68a" opacity={0.9} /><path d="M41 146h38M39 156h42M41 166h38" stroke={INK} strokeOpacity="0.3" strokeWidth="2.5" /></>,
  },

  unicorn: {
    back: ({ color }) => (
      <>
        <path d="M84 60c26 6 30 36 20 62 14-2 18 22 4 30-18 2-24-20-20-40z" fill="#f9a8d4" />
        <path d="M84 72c18 8 20 30 14 50 8 4 8 14 0 20-12-4-16-20-14-36z" fill="#7dd3fc" />
        <path d="M84 84c10 8 12 22 8 36 4 6 2 10-4 14z" fill="#fde047" />
        <Pair><path d="M24 62 22 28c12 2 20 10 24 20z" fill={color} /><path d="M29 52 28 37c5 2 9 6 11 11z" fill="#ffc4d6" /></Pair>
      </>
    ),
    top: () => (
      <>
        <path d="M52 40 60 0l8 40c-5 3-11 3-16 0z" fill={GOLD} />
        <path d="M54 31l13-5M56 22l9-4M57.5 14l5-2.5" stroke={DARK_GOLD} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M60 42c12-4 26 4 30 20-10-6-16-4-20 2-2-8-6-10-12-10-6 0-10 4-10 10-6-10 2-20 12-22z" fill="#f9a8d4" />
        <path d="M64 46c8-1 16 4 20 11-7-2-12 0-15 3-1-6-4-8-9-8z" fill="#7dd3fc" />
      </>
    ),
    chest: () => <Star x={60} y={154} r={14} fill={GOLD} />,
  },

  bee: {
    back: () => (
      <Pair>
        <path d="M34 126C12 96-2 104 3 124c4 16 20 20 32 14z" fill="#e8f6ff" opacity="0.9" />
        <path d="M34 142c-18-4-28 6-24 18 6 12 20 6 26-6z" fill="#cfeaff" opacity="0.9" />
      </Pair>
    ),
    chest: () => <path d="M27 134c20 11 46 11 66 0v12c-20 10-46 10-66 0zM27 158c20 9 46 9 66 0l-3 12c-18 7-42 7-60 0z" fill={INK} />,
    top: ({ color }) => (
      <>
        <Pair>
          <path d="M50 34C44 20 34 14 24 14" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
          <path d="M50 34C44 20 34 14 24 14" fill="none" stroke="#3b4658" strokeWidth="4" strokeLinecap="round" />
          <circle cx="22" cy="14" r="8.5" fill={color} />
          <circle cx="20" cy="11" r="2.5" fill="#fff" opacity="0.7" />
          <circle cx="41" cy="102" r="4.5" fill="#ffb3c7" opacity="0.8" />
        </Pair>
        <path d="M34 50c16-10 36-10 52 0l5 10c-18-12-44-12-62 0z" fill={INK} />
        <path d="M55 101q5 5 10 0" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      </>
    ),
  },

  wizard: {
    top: ({ color }) => (
      <>
        <path d="M36 101c4 10 14 5 24 5s20 5 24-5c8 26-6 54-24 74-18-20-32-48-24-74z" fill="#eef2f8" />
        <path d="M48 116c0 16 4 30 9 42M72 116c0 16-4 30-9 42M60 114v50" fill="none" stroke="#b6c2d4" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M60 104c-6-5-14-3-18 3 6 4 14 3 18-1 4 4 12 5 18 1-4-6-12-8-18-3z" fill="#fff" />
        <path d="M24 60C34 40 42 14 72 1c10-2 22 8 24 18-8-4-14-4-16 0 4 12 10 28 16 41z" fill={color} />
        <path d="M72 1c10-2 22 8 24 18-8-4-14-4-16 0z" fill={INK} opacity="0.3" />
        <path d="M5 64c14-16 96-16 110 0-16 14-94 14-110 0z" fill={color} />
        <path d="M5 64c14-16 96-16 110 0-16 14-94 14-110 0z" fill={INK} opacity="0.22" />
        <path d="M27 54c18-8 48-8 66 0l3 7c-20-8-52-8-72 0z" fill={GOLD} />
        <Star x={58} y={34} r={8} fill={GOLD} />
        <Star x={76} y={42} r={4.5} fill={GOLD} />
        <Star x={66} y={15} r={4} fill={GOLD} />
      </>
    ),
  },

  pirate: {
    top: ({ color }) => (
      <>
        <path d="M34 78 84 96" stroke="#7c8798" strokeWidth="2.5" />
        <path d="M61 80h13c2 10-2 16-6.5 16S59 90 61 80z" fill="#39455a" stroke="#7c8798" strokeWidth="1.5" />
        <path d="M6 54C22 50 30 36 34 20c16-10 36-10 52 0 4 16 12 30 28 34-10 14-30 10-54 10S16 68 6 54z" fill="#1b2433" />
        <path d="M6 54C22 50 30 36 34 20c16-10 36-10 52 0 4 16 12 30 28 34" fill="none" stroke={color} strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="60" cy="36" r="10.5" fill={BONE} />
        <path d="M54 43h12v8H54z" fill={BONE} />
        <circle cx="56" cy="36" r="3" fill={INK} /><circle cx="64" cy="36" r="3" fill={INK} />
        <path d="M58 46v5M62 46v5" stroke={INK} strokeWidth="1.6" />
      </>
    ),
    chest: () => (
      <>
        <path d="M84 118 34 176" stroke="#5b3a1e" strokeWidth="8" />
        <path d="M30 168h60v9H30z" fill="#5b3a1e" />
        <path d="M52 165h16v15H52z" fill={GOLD} /><path d="M56 169h8v7h-8z" fill="#5b3a1e" />
        <path d="M88 172h18v9H88z" fill="#5b3a1e" />
        <path d="M98 181v10c0 9-13 9-13 0" fill="none" stroke={STEEL} strokeWidth="4.5" strokeLinecap="round" />
      </>
    ),
    patch: true,
  },

  king: {
    back: ({ color }) => (
      <>
        <path d="M26 112C8 140 4 180 2 212c20-8 96-8 116 0-2-32-6-72-24-100z" fill={color} />
        <path d="M26 112C8 140 4 180 2 212c20-8 96-8 116 0-2-32-6-72-24-100z" fill={INK} opacity="0.42" />
        <path d="M2 206c20-8 96-8 116 0v9c-20-8-96-8-116 0z" fill={BONE} />
      </>
    ),
    top: () => (
      <>
        <path d="M30 56 22 12l20 17L60 2l18 27 20-17-8 44c-16 7-44 7-60 0z" fill={GOLD} />
        <path d="M30 56c16 7 44 7 60 0l2-11c-18 8-46 8-64 0z" fill={DARK_GOLD} />
        <circle cx="60" cy="53" r="4" fill="#e11d48" /><circle cx="42" cy="51" r="3" fill="#38bdf8" /><circle cx="78" cy="51" r="3" fill="#38bdf8" />
        <circle cx="22" cy="12" r="4" fill="#fff" /><circle cx="60" cy="4" r="4" fill="#fff" /><circle cx="98" cy="12" r="4" fill="#fff" />
      </>
    ),
    chest: () => (
      <>
        <path d="M18 120c20 14 64 14 84 0l2 16c-24 18-64 18-88 0z" fill={BONE} />
        <path d="M32 134v6M46 140v6M74 140v6M88 134v6" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <circle cx="60" cy="150" r="9" fill={GOLD} stroke={DARK_GOLD} strokeWidth="2" /><circle cx="60" cy="150" r="3.5" fill="#e11d48" />
      </>
    ),
  },

  viking: {
    top: ({ color }) => (
      <>
        <Pair>
          <path d="M26 60C6 58-2 34 6 8c6 16 14 26 30 30z" fill={BONE} />
          <path d="M6 8c-3 9-4 16-3 23 4-1 6-4 9-8-3-5-5-10-6-15z" fill="#b9a67c" />
        </Pair>
        <path d="M22 70c0-32 16-48 38-48s38 16 38 48c-22-8-54-8-76 0z" fill={STEEL} />
        <path d="M30 56c4-16 14-26 26-28" fill="none" stroke="#fff" strokeOpacity="0.7" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M20 72c22-10 58-10 80 0v-11c-22-10-58-10-80 0z" fill={IRON} />
        <path d="M54 22h12v62l-6 5-6-5z" fill={IRON} />
        <circle cx="32" cy="64" r="2.5" fill="#e7edf5" /><circle cx="46" cy="61" r="2.5" fill="#e7edf5" /><circle cx="74" cy="61" r="2.5" fill="#e7edf5" /><circle cx="88" cy="64" r="2.5" fill="#e7edf5" />
        <path d="M34 100c6 9 16 4 26 4s20 5 26-4c8 18 0 34-10 38l-5 20-7-16h-8l-7 16-5-20c-10-4-18-20-10-38z" fill="#d97706" />
        <path d="M46 108l3 26M74 108l-3 26M60 108v30" stroke="#92400e" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M44 140h10M66 140h10" stroke={color} strokeWidth="4" strokeLinecap="round" />
      </>
    ),
    eyes: 2,
  },

  ninja: {
    back: () => (
      <>
        <path d="M104 92 20 176" stroke="#1b2433" strokeWidth="8" strokeLinecap="round" />
        <path d="M116 78 101 93" stroke="#3b4658" strokeWidth="8" strokeLinecap="round" />
        <path d="M95 86l14 14" stroke={GOLD} strokeWidth="5" strokeLinecap="round" />
        <path d="M24 66C10 60 6 74 0 70c2 10 10 14 20 10zM22 72C12 76 14 88 6 92c10 4 18-4 22-14z" fill="#e11d48" />
      </>
    ),
    head: ({ color }) => (
      <>
        <path d={WRAP} fill={color} />
        <path d="M27 84c0-6 8-8 33-8s33 2 33 8c0 10-10 15-33 15s-33-5-33-15z" fill={INK} />
        <path d="M28 106c20 9 44 9 64 0M36 115c16 6 32 6 48 0" fill="none" stroke={INK} strokeOpacity="0.3" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M23 70c20-12 54-12 74 0l1-12C76 46 44 46 22 58z" fill="#e11d48" />
        <rect x="44" y="49" width="32" height="14" rx="3" fill={STEEL} />
        <Star x={60} y={56} r={5} fill={IRON} />
        <path d="M38 44c5-5 10-8 16-9" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
    chest: () => (
      <>
        <path d="M34 122 74 166M86 122 46 166" stroke={INK} strokeOpacity="0.4" strokeWidth="5" />
        <path d="M30 164h60v10H30z" fill="#e11d48" /><path d="M56 172l-6 18 8 1 3-17z" fill="#be123c" />
      </>
    ),
  },

  knight: {
    back: ({ color }) => <path d="M62 34C54 8 78-4 100 4c14 6 16 24 8 42-2-14-8-20-16-20 2 6 2 12 0 18-8-10-18-12-30-10z" fill={color} />,
    head: ({ color }) => (
      <>
        <path d="M22 62c4-22 20-34 38-34s34 12 38 34l-4 52c-10 10-22 12-34 12s-24-2-34-12z" fill={STEEL} />
        <path d="M60 126c12 0 24-2 34-12l4-52c-4-22-20-34-38-34z" fill={INK} opacity="0.13" />
        <path d="M55 28h10v98H55z" fill={color} />
        <path d="M24 74h72l-2 24H26z" fill={INK} />
        <path d="M20 70h80v7H20zM23 95h74v6H23z" fill={IRON} />
        <path d="M36 108v9M44 110v9M76 110v9M84 108v9" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <path d="M30 60c4-12 11-19 20-23" fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="3.5" strokeLinecap="round" />
      </>
    ),
    chest: ({ color }) => (
      <>
        <Pair><path d="M12 128c2-14 14-18 24-12l-2 20c-8 2-16 0-22-8z" fill={STEEL} /></Pair>
        <path d="M72 140c10 0 16-2 20-5 4 3 10 5 20 5 1 24-6 38-20 46-14-8-21-22-20-46z" fill={color} stroke={STEEL} strokeWidth="5" strokeLinejoin="round" />
        <path d="M76 156 92 148l16 8v9l-16-8-16 8z" fill="#fff" />
      </>
    ),
  },

  robot: {
    head: ({ color }) => (
      <>
        <path d="M60 42V16" stroke={IRON} strokeWidth="5" />
        <circle cx="60" cy="12" r="9" fill="#ff4d6a" /><circle cx="57" cy="9" r="2.5" fill="#fff" opacity="0.8" />
        <Pair><rect x="8" y="66" width="14" height="30" rx="5" fill={IRON} /></Pair>
        <rect x="17" y="38" width="86" height="82" rx="15" fill={color} />
        <rect x="28" y="54" width="64" height="50" rx="9" fill={INK} />
        <path d="M44 97h32" stroke="#7df9c0" strokeWidth="4" strokeDasharray="4 3" />
        <circle cx="27" cy="47" r="2.5" fill={INK} opacity="0.4" /><circle cx="93" cy="47" r="2.5" fill={INK} opacity="0.4" /><circle cx="27" cy="112" r="2.5" fill={INK} opacity="0.4" /><circle cx="93" cy="112" r="2.5" fill={INK} opacity="0.4" />
        <path d="M36 45h26" stroke="#fff" strokeOpacity="0.45" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
    chest: () => (
      <>
        <rect x="38" y="134" width="44" height="32" rx="6" fill={IRON} /><rect x="42" y="138" width="22" height="14" rx="2.5" fill={INK} />
        <path d="M44 147l4-4 4 4 4-6 5 5" fill="none" stroke="#7df9c0" strokeWidth="2" />
        <circle cx="72" cy="142" r="3.5" fill="#ff4d6a" /><circle cx="72" cy="152" r="3.5" fill={GOLD} /><path d="M43 159h32" stroke={INK} strokeWidth="3" strokeDasharray="5 3" />
      </>
    ),
    eyes: 5,
  },

  astronaut: {
    back: () => <rect x="12" y="104" width="96" height="66" rx="14" fill={IRON} />,
    head: ({ color }) => (
      <>
        <circle cx="60" cy="74" r="48" fill="#eef3fa" />
        <path d="M60 26a48 48 0 0 1 0 96 62 62 0 0 0 0-96z" fill={INK} opacity="0.1" />
        <rect x="53" y="25" width="14" height="20" rx="3" fill={color} />
        <Pair><rect x="5" y="64" width="13" height="26" rx="5" fill={color} /></Pair>
        <path d="M22 82c0-22 15-34 38-34s38 12 38 34-14 30-38 30-38-8-38-30z" fill={color} />
        <path d="M28 82c0-18 12-28 32-28s32 10 32 28-12 24-32 24-32-6-32-24z" fill={INK} />
        <path d="M36 76c2-8 8-13 16-14" fill="none" stroke="#fff" strokeOpacity="0.8" strokeWidth="5" strokeLinecap="round" />
      </>
    ),
    chest: () => (
      <>
        <path d="M26 120c20 12 48 12 68 0v10c-20 12-48 12-68 0z" fill="#eef3fa" />
        <rect x="40" y="142" width="40" height="24" rx="5" fill="#eef3fa" /><circle cx="49" cy="150" r="3.5" fill="#ff4d6a" /><circle cx="60" cy="150" r="3.5" fill={GOLD} /><circle cx="71" cy="150" r="3.5" fill="#22c55e" /><path d="M46 160h28" stroke={IRON} strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },

  pumpkin: {
    head: ({ color }) => (
      <>
        <path d="M54 40C54 26 48 18 42 14l12-6c8 6 12 18 13 32z" fill="#3f7d34" />
        <path d="M66 34c8-14 24-14 32-6-8 10-20 14-32 6z" fill="#57a548" />
        <path d="M60 38c-8-6-20-4-26 2C14 40 4 60 6 84c2 26 18 40 34 38 8 5 32 5 40 0 16 2 32-12 34-38 2-24-8-44-28-44-6-6-18-8-26-2z" fill={color} />
        <path d="M34 40c-14 14-16 62 6 82M86 40c14 14 16 62-6 82M50 37c-6 6-9 14-10 24M70 37c6 6 9 14 10 24" fill="none" stroke={INK} strokeOpacity="0.28" strokeWidth="3" strokeLinecap="round" />
        <Pair><path d="M32 95 45 68l13 27c-8 3-18 3-26 0z" fill={INK} /></Pair>
        <path d="M24 100c8 4 14 5 20 5l4 6 6-5h12l6 5 4-6c6 0 12-1 20-5-4 14-18 21-36 21s-32-7-36-21z" fill={INK} />
        <path d="M15 66c2-8 6-13 12-16" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
    chest: () => <path d="M30 122l12 14 10-9 8 12 8-12 10 9 12-14c-18 10-42 10-60 0z" fill="#57a548" />,
    eyes: 8,
  },

  mummy: {
    head: ({ color }) => (
      <>
        <path d={WRAP} fill={BONE} />
        <path d="M29 82c8-7 54-7 62 0 2 12-8 18-31 18s-33-6-31-18z" fill={INK} />
        <path d="M30 52c18 6 42 4 58-4M24 68c22 2 50 0 72-6M40 37c12 4 26 3 38-2M25 104c20 10 48 6 68-6M36 117c16 2 34-2 46-10" fill="none" stroke="#a8977a" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M24 66c20 2 50 0 72-6l-3-8c-22 6-46 8-66 5z" fill={color} />
        <path d="M94 54c14-6 20 6 26 2-2 12-14 14-24 8z" fill={BONE} />
      </>
    ),
    chest: () => (
      <>
        <path d="M28 128c22 10 44 8 64-4l1 10c-20 12-44 12-65 3zM27 150c22 8 48 4 66-8v10c-20 12-46 14-65 7zM30 172c20 6 44 2 62-10l-2 12-6 8H34z" fill={BONE} />
        <path d="M12 142l20 4-1 9-20-4zM13 162l20 2v8l-18-2zM108 138l-20 6 1 9 20-6zM108 158l-20 4v9l18-4z" fill={BONE} />
        <path d="M40 182h16v5H40zM39 192h18v5H39zM64 182h16v5H64zM63 192h18v5H63z" fill={BONE} />
      </>
    ),
  },

  skeleton: {
    top: () => (
      <>
        <path d="M60 68c-18 0-27 11-27 24 0 8 4 12 9 14l2 12h32l2-12c5-2 9-6 9-14 0-13-9-24-27-24z" fill={BONE} />
        <ellipse cx="50" cy="90" rx="9" ry="9.5" fill={INK} /><ellipse cx="70" cy="90" rx="9" ry="9.5" fill={INK} />
        <path d="M60 98l-3.5 7h7z" fill={INK} />
        <path d="M44 111h32M50 107v10M56.5 108v9M63.5 108v9M70 107v10" stroke={INK} strokeWidth="2" />
      </>
    ),
    chest: () => (
      <g fill="none" stroke={BONE} strokeWidth="5" strokeLinecap="round">
        <path d="M60 128v46" />
        <path d="M38 138c8-5 36-5 44 0M38 150c8-5 36-5 44 0M42 162c6-4 30-4 36 0" />
        <path d="M17 138l3 30M103 138l-3 30M48 182v16M72 182v16" />
      </g>
    ),
    eyes: 4,
  },

  vampire: {
    back: ({ color }) => (
      <>
        <path d="M26 112C4 140 2 180 0 214c12-10 20-4 30 2 10-10 20-6 30 0 10-6 20-10 30 0 10-6 18-12 30-2-2-34-4-74-26-102z" fill={color} />
        <path d="M30 124c-14 26-16 56-14 80 12-8 76-8 88 0 2-24 0-54-14-80z" fill={INK} opacity="0.6" />
        <Pair><path d="M36 128C16 118 6 92 6 62c16 10 30 30 40 62z" fill={color} /><path d="M38 124C24 112 15 94 12 74c11 9 22 26 30 48z" fill={INK} opacity="0.45" /></Pair>
      </>
    ),
    head: () => (
      <>
        <path d="M28 76c0-26 14-40 32-40s32 14 32 40c0 26-14 46-32 46S28 102 28 76z" fill="#d5dcec" />
        <path d="M24 88C14 48 34 24 60 24s46 24 36 64c-4-14-8-22-14-26-6 0-16 4-22 16-6-12-16-16-22-16-6 4-10 12-14 26z" fill="#2c2f52" />
        <path d="M40 44c6-7 12-10 20-11" fill="none" stroke="#8f9be0" strokeWidth="3.5" strokeLinecap="round" />
        <Pair><path d="M38 84c4-4 14-3 19 2 0 8-4 11-9 11s-10-4-10-13z" fill={INK} /></Pair>
        <path d="M46 106c8 5 20 5 28 0" fill="none" stroke="#9f1239" strokeWidth="3" strokeLinecap="round" />
        <path d="M49 107l3 8 3.5-7zM64.5 108l3.5 7 3-8z" fill="#fff" />
      </>
    ),
    chest: () => (
      <>
        <path d="M46 120h28l-6 52H52z" fill="#eef2f8" />
        <path d="M60 130 44 122v17zM60 130l16-8v17z" fill="#e11d48" /><circle cx="60" cy="130" r="4" fill="#9f1239" />
        <circle cx="60" cy="146" r="2" fill={INK} /><circle cx="60" cy="157" r="2" fill={INK} />
      </>
    ),
    eyes: 4,
  },

  cowboy: {
    top: ({ color }) => (
      <>
        <path d="M30 56C30 34 34 12 46 9c6-1 8 5 14 5s8-6 14-5c12 3 16 25 16 47z" fill="#a8693a" />
        <path d="M60 14c-4 8-4 16-2 24" fill="none" stroke="#6f4020" strokeWidth="3" strokeLinecap="round" />
        <path d="M29 58c18-9 44-9 62 0l-1-13c-18-8-42-8-60 0z" fill={color} />
        <path d="M0 42c8 12 22 13 34 11 16-4 36-4 52 0 12 2 26 1 34-11 2 22-24 30-60 30S-2 64 0 42z" fill="#c58249" />
        <path d="M8 56c20 12 84 12 104 0" fill="none" stroke="#6f4020" strokeOpacity="0.5" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ),
    chest: () => (
      <>
        <path d="M28 118c20 12 44 12 64 0l-32 32z" fill="#e11d48" />
        <circle cx="46" cy="130" r="2" fill="#fff" /><circle cx="60" cy="136" r="2" fill="#fff" /><circle cx="74" cy="130" r="2" fill="#fff" /><circle cx="60" cy="127" r="1.8" fill="#fff" />
        <Star x={80} y={154} r={9} fill={GOLD} />
        <path d="M30 170h60v9H30z" fill="#6f4020" /><ellipse cx="60" cy="174" rx="9" ry="6.5" fill={GOLD} />
      </>
    ),
  },

  detective: {
    top: ({ color }) => (
      <>
        <path d="M30 54c0-24 6-38 18-40 6 0 8 4 12 4s6-4 12-4c12 2 18 16 18 40z" fill={color} />
        <path d="M30 54c0-24 6-38 18-40 6 0 8 4 12 4s6-4 12-4c12 2 18 16 18 40z" fill={INK} opacity="0.28" />
        <path d="M29 58c18-8 44-8 62 0l-1-14c-18-7-42-7-60 0z" fill={INK} />
        <path d="M6 62c12-14 96-14 108 0-10 14-98 14-108 0z" fill={color} />
        <path d="M14 65c18 8 74 8 92 0" fill="none" stroke={INK} strokeOpacity="0.35" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M60 99c-6-4-14-3-19 5 7 1 14 1 19-2 5 3 12 3 19 2-5-8-13-9-19-5z" fill="#a8693a" />
      </>
    ),
    chest: () => (
      <>
        <path d="M42 118 60 150 78 118l12 8-14 22 6 4-22 24-22-24 6-4-14-22z" fill="#e0c097" />
        <path d="M54 130h12l-3 7 4 22-7 8-7-8 4-22z" fill="#e11d48" />
        <path d="M30 168h60v8H30z" fill="#8a5a34" /><path d="M53 165h14v14H53z" fill={GOLD} /><path d="M57 169h6v6h-6z" fill="#8a5a34" />
        <path d="M98 178l-7 18" stroke="#8a5a34" strokeWidth="6" strokeLinecap="round" />
        <circle cx="103" cy="162" r="13" fill="#d8f0ff" opacity="0.92" /><circle cx="103" cy="162" r="13" fill="none" stroke={GOLD} strokeWidth="4.5" /><path d="M96 160c1-4 4-6 7-6" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ),
  },

  jester: {
    top: ({ color }) => (
      <>
        <path d="M24 66C18 38 12 32 4 40 4 14 34 8 50 44z" fill={color} />
        <path d="M96 66c6-28 12-34 20-26 0-26-30-32-46 4z" fill="#fff" />
        <path d="M38 52C40 26 50 12 60 4c10 8 20 22 22 48z" fill="#7c3aed" />
        <path d="M60 4c10 8 20 22 22 48H60z" fill={GOLD} />
        <path d="M20 70c22-16 58-16 80 0l-1-12c-22-14-56-14-78 0z" fill={INK} />
        <path d="M28 60l6-3M44 54l6-1M70 53l6 1M86 57l6 3" stroke={GOLD} strokeWidth="4" strokeLinecap="round" />
        <circle cx="6" cy="44" r="6.5" fill={GOLD} /><circle cx="114" cy="44" r="6.5" fill={GOLD} /><circle cx="60" cy="7" r="6.5" fill="#fff" />
        <path d="M46 99c6 10 22 10 28 0" fill="none" stroke="#ff4d6a" strokeWidth="3.5" strokeLinecap="round" />
        <Pair><circle cx="42" cy="99" r="4" fill="#ff4d6a" /></Pair>
      </>
    ),
    chest: () => (
      <>
        <path d="M60 126h33c0 20-3 44-3 46l-8 10H60z" fill="#7c3aed" />
        <path d="M60 138l9 12-9 12-9-12z" fill={GOLD} />
        <path d="M18 118l10 16 9-9 7 14 8-11 8 14 8-14 8 11 7-14 9 9 10-16c-24 14-60 14-84 0z" fill="#fff" />
      </>
    ),
  },

  chef: {
    top: () => (
      <>
        <path d="M32 62V42C14 42 10 20 28 16 32 2 52-2 60 7c8-9 28-5 32 9 18 4 14 26-4 26v20c-16 6-40 6-56 0z" fill="#f8fafc" />
        <path d="M44 48V32M60 50V30M76 48V32" stroke="#c3cddb" strokeWidth="3" strokeLinecap="round" />
        <path d="M32 64c16 6 40 6 56 0V52c-16 6-40 6-56 0z" fill="#dbe3ee" />
        <path d="M60 100c-5-6-12-5-15 0-3 3-8 2-9-2-2 10 14 14 24 6 10 8 26 4 24-6-1 4-6 5-9 2-3-5-10-6-15 0z" fill="#4a2c17" />
      </>
    ),
    chest: () => (
      <>
        <path d="M102 176 112 130" stroke="#a8693a" strokeWidth="5" strokeLinecap="round" /><ellipse cx="113" cy="122" rx="6.5" ry="10" fill="#a8693a" />
        <path d="M36 138h48l5 44H31z" fill="#f8fafc" /><path d="M40 138 34 120M80 138l6-18" stroke="#f8fafc" strokeWidth="5" />
        <path d="M44 156h32v14c-10 4-22 4-32 0z" fill="#dbe3ee" />
        <path d="M34 118c16 10 36 10 52 0l-3 9c-14 7-32 7-46 0z" fill="#e11d48" /><path d="M56 128l-5 13 9-5 9 5-5-13z" fill="#be123c" />
      </>
    ),
  },
};
