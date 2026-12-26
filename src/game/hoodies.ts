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

/** Same person keeps the same hoodie on discussion and reveal. */
export function assignHoods(players: { key: string; name: string }[]): Map<string, HoodId> {
  const used = new Set<number>();
  const out = new Map<string, HoodId>();
  const ordered = [...players].sort((a, b) => a.name.localeCompare(b.name) || a.key.localeCompare(b.key));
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
