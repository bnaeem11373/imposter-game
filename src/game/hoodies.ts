export const HOODS = [
  { id: "cyan", hex: "#38bdf8", eye: "#e7fbff" },
  { id: "red", hex: "#f07178", eye: "#ffe8ea" },
  { id: "violet", hex: "#c084fc", eye: "#f4e8ff" },
  { id: "lime", hex: "#4ade80", eye: "#e9fff2" },
  { id: "amber", hex: "#fbbf24", eye: "#fff6d8" },
  { id: "pink", hex: "#f472b6", eye: "#ffe6f2" },
  { id: "orange", hex: "#fb923c", eye: "#fff1e4" },
  { id: "teal", hex: "#2dd4bf", eye: "#e7fffb" },
] as const;

export type HoodId = (typeof HOODS)[number]["id"];

export const LOCAL_MAX = HOODS.length;

/** What a character wears. Anyone can wear any of them, in their own color. */
export const OUTFITS = [
  "hoodie", "cat", "bunny", "bear", "frog",
  "shark", "dino", "unicorn", "bee", "robot",
  "ninja", "pirate", "knight", "viking", "king",
  "wizard", "vampire", "mummy", "skeleton", "pumpkin",
  "detective", "cowboy", "astronaut", "jester", "chef",
] as const;

export type OutfitId = (typeof OUTFITS)[number];
export type Look = { outfit: OutfitId; hood?: HoodId };

export function outfitFrom(value: unknown): OutfitId {
  return OUTFITS.find((id) => id === value) ?? "hoodie";
}

/** Undefined means the player never picked a color, so the game gives them one. */
export function hoodFrom(value: unknown): HoodId | undefined {
  return HOODS.find((hood) => hood.id === value)?.id;
}

export function hoodOf(id: string) {
  return HOODS.find((hood) => hood.id === id) ?? HOODS[0];
}

function hashName(name: string) {
  let h = 2166136261;
  const text = name.trim().toLocaleLowerCase();
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Same person keeps the same color on discussion and reveal, on every phone.
 * A color someone asked for goes to whoever is first in the room, then everyone else gets one by name.
 * During a game the colors are locked: each player keeps theirs, whoever leaves.
 */
export function assignHoods(players: { key: string; name: string; want?: HoodId }[], locked = false): Map<string, HoodId> {
  const used = new Set<number>();
  const out = new Map<string, HoodId>();
  for (const player of players) {
    const index = HOODS.findIndex((hood) => hood.id === player.want);
    if (index < 0 || (used.has(index) && !locked)) continue;
    used.add(index);
    out.set(player.key, HOODS[index]!.id);
  }
  const ordered = players.filter((player) => !out.has(player.key)).sort((a, b) => a.name.localeCompare(b.name) || a.key.localeCompare(b.key));
  for (const player of ordered) {
    let index = hashName(player.name) % HOODS.length;
    let hops = 0;
    while (used.has(index) && hops < HOODS.length) {
      index = (index + 1) % HOODS.length;
      hops += 1;
    }
    used.add(index);
    out.set(player.key, HOODS[index]?.id ?? "cyan");
  }
  return out;
}
