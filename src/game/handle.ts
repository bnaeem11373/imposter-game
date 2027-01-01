/** Same rule as the check on imposter_profiles.handle in the database. */
const HANDLE = /^[a-z0-9][a-z0-9._]{2,15}$/;

export const HANDLE_MAX = 16;

/** Turns whatever was typed or pasted into something that could be a handle. */
export function cleanHandle(raw: string): string {
  return raw.normalize("NFKC").toLowerCase().replace(/[^a-z0-9._]/g, "").replace(/^[._]+/, "").slice(0, HANDLE_MAX);
}

export function isHandle(text: string): boolean {
  return HANDLE.test(text);
}
