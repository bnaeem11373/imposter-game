export const MAX_PLAYERS = 10;

export function mediaBudget(players: number) {
  const n = Math.max(1, players);
  if (n >= 8) return { width: 240, height: 240, fps: 15, videoBitrate: 140_000, audioBitrate: 20_000 };
  if (n >= 5) return { width: 320, height: 320, fps: 20, videoBitrate: 220_000, audioBitrate: 24_000 };
  return { width: 480, height: 480, fps: 24, videoBitrate: 450_000, audioBitrate: 32_000 };
}

/** One link per pair. A peer offers only when it has media and no link yet. */
export function shouldOffer(selfId: string, otherId: string, haveMedia: boolean, linked: boolean): boolean {
  if (!haveMedia || linked || selfId === otherId) return false;
  return true;
}

export function meshLinks(ids: string[], withMedia: string[]): number {
  const media = new Set(withMedia);
  let links = 0;
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      const a = ids[i]!;
      const b = ids[j]!;
      const offer = shouldOffer(a, b, media.has(a), false) || shouldOffer(b, a, media.has(b), false);
      if (offer) links += 1;
    }
  }
  return links;
}

export function uplinkKbps(players: number, camera: boolean): number {
  const budget = mediaBudget(players);
  const each = (camera ? budget.videoBitrate : 0) + budget.audioBitrate;
  return Math.round(((players - 1) * each) / 1000);
}
