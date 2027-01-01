function publicAsset(path: string) {
  const base = import.meta.env?.BASE_URL || "/";
  return `${base}${path.replace(/^\//, "")}`;
}

export const ALIEN_PORTRAITS = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => publicAsset(`ghosts/ghost-${n}.png`));

function hashName(name: string) {
  let h = 2166136261;
  const text = name.trim().toLocaleLowerCase();
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Stable face per name. If two players want the same face, the later name takes the next free one. */
export function assignPortraits(players: { key: string; name: string }[]): Map<string, string> {
  const used = new Set<number>();
  const out = new Map<string, string>();
  const ordered = [...players].sort((a, b) => a.name.localeCompare(b.name) || a.key.localeCompare(b.key));
  for (const player of ordered) {
    let index = hashName(player.name) % ALIEN_PORTRAITS.length;
    let hops = 0;
    while (used.has(index) && hops < ALIEN_PORTRAITS.length) {
      index = (index + 1) % ALIEN_PORTRAITS.length;
      hops += 1;
    }
    used.add(index);
    out.set(player.key, ALIEN_PORTRAITS[index] ?? ALIEN_PORTRAITS[0]!);
  }
  return out;
}
