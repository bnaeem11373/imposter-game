import { sameThing } from "./word-list.ts";

const PLAYED = "imposterPlayed";

/** Words this phone has already played, by their English name, so switching the language doesn't bring them back. */
function played(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(PLAYED) ?? "[]");
    return Array.isArray(saved) ? saved.filter((word) => typeof word === "string") : [];
  } catch {
    return [];
  }
}

export function keepPlayed(word: string) {
  try {
    localStorage.setItem(PLAYED, JSON.stringify([...new Set([...played(), sameThing(word)])]));
  } catch {
    /* private mode */
  }
}

/** Takes out the words that were played. Once all the picked categories are used up, they start over. */
export function withoutPlayed(categories: Record<string, string[]>, used: string[]): { categories: Record<string, string[]>; over: boolean } {
  const gone = new Set(used);
  const left = Object.entries(categories)
    .map(([name, words]) => [name, words.filter((word) => !gone.has(sameThing(word)))] as const)
    .filter(([, words]) => words.length > 0);
  return left.length > 0 ? { categories: Object.fromEntries(left), over: false } : { categories, over: true };
}

/** The words still to play on this phone. */
export function freshWords(categories: Record<string, string[]>): Record<string, string[]> {
  const before = played();
  const { categories: left, over } = withoutPlayed(categories, before);
  if (over) {
    const again = new Set(Object.values(categories).flat().map(sameThing));
    try {
      localStorage.setItem(PLAYED, JSON.stringify(before.filter((word) => !again.has(word))));
    } catch {
      /* private mode */
    }
  }
  return left;
}
