export type Tally = {
  crewWins: boolean;
  inconclusive: boolean;
  tally: { id: string; votes: number }[];
  accused: string[];
};

export function shuffle<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const cur = a[i]!;
    a[i] = a[j]!;
    a[j] = cur;
  }
  return a;
}

export function pickRound(
  playerIds: string[],
  k: number,
  categories: Record<string, string[]>,
): { category: string; word: string; imposterIds: string[] } | null {
  const keys = Object.keys(categories).filter((c) => (categories[c]?.length ?? 0) > 0);
  if (keys.length === 0 || k < 1 || playerIds.length < k + 2) return null;
  const category = keys[Math.floor(Math.random() * keys.length)]!;
  const list = categories[category]!;
  const word = list[Math.floor(Math.random() * list.length)]!;
  return { category, word, imposterIds: shuffle(playerIds).slice(0, k) };
}

/**
 * Each ballot names exactly k suspects.
 * Crew wins only when those k seats are a clean top-k and they are exactly the imposters.
 * A tie on the cutoff, or nobody clearly ahead, lets the imposters slip through.
 */
export function tallyVotes(
  playerIds: string[],
  ballots: string[][],
  imposterIds: string[],
  k: number,
): Tally {
  const counts = new Map(playerIds.map((id) => [id, 0]));
  for (const ballot of ballots) {
    const seen = new Set<string>();
    for (const id of ballot) {
      if (!counts.has(id) || seen.has(id)) continue;
      seen.add(id);
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }
  }
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const tally = ranked.map(([id, votes]) => ({ id, votes }));
  const empty: Tally = { crewWins: false, inconclusive: true, tally, accused: [] };
  if (k < 1 || ranked.length < k) return empty;
  const cutoff = ranked[k - 1]![1];
  const tied = cutoff === 0 || ranked.slice(k).some(([, votes]) => votes === cutoff);
  if (tied) return empty;
  const accused = ranked.slice(0, k).map(([id]) => id);
  const imp = new Set(imposterIds);
  const crewWins = accused.length === imp.size && accused.every((id) => imp.has(id));
  return { crewWins, inconclusive: false, tally, accused };
}
