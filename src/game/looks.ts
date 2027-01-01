import { hoodFrom, outfitFrom, type Look } from "./hoodies.ts";

const MINE = "imposterLook";
const FRIENDS = "imposterLooks";
const KEEP = 40;

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* A full or blocked store only means the look is not remembered. */
  }
}

function lookFrom(value: unknown): Look {
  const row = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  return { outfit: outfitFrom(row.outfit), hood: hoodFrom(row.hood) };
}

/** The character this phone plays as online. */
export const myLook = () => lookFrom(read(MINE));
export const keepMyLook = (look: Look) => write(MINE, look);

type Saved = [name: string, look: Look][];
const key = (name: string) => name.trim().toLocaleLowerCase();

function friends(): Saved {
  const list = read(FRIENDS);
  return Array.isArray(list) ? list.filter((row) => Array.isArray(row) && typeof row[0] === "string").map((row) => [row[0], lookFrom(row[1])]) : [];
}

/** People who play on this one phone get their character back by typing the same name. */
export const lookFor = (name: string): Look | null => friends().find(([who]) => who === key(name))?.[1] ?? null;
export const keepLookFor = (name: string, look: Look) =>
  write(FRIENDS, [[key(name), look], ...friends().filter(([who]) => who !== key(name))].slice(0, KEEP));
