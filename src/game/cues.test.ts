import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { ALL_CUES, HUNT, INTRO, RATE, reelTicks, RIDE, samples, SMOKE, SWAP, type Cue } from "./cues.ts";

const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
const near = (a: number, b: number, gap: number, what: string) => assert.ok(Math.abs(a - b) <= gap, `${what}: ${a} vs ${b}`);
const number = (pattern: RegExp) => {
  const found = css.match(pattern)?.[1];
  assert.ok(found, `no match for ${pattern}`);
  return Number(found);
};

/** How much louder the 25 ms after a moment is than the 25 ms before it. */
function jump(cue: Cue, at: number) {
  const data = samples(cue);
  const rms = (from: number) => {
    if (from < 0) return 0;
    const start = Math.round(from * RATE);
    const part = data.subarray(start, start + Math.round(0.025 * RATE));
    return Math.sqrt(part.reduce((sum, v) => sum + v * v, 0) / part.length);
  };
  return rms(at) / (rms(at - 0.025) + 1e-4);
}

describe("sound follows the animations", () => {
  it("keeps the same times as styles.css", () => {
    near(INTRO.doors, number(/animation: in-door-l [\d.]+s .*? ([\d.]+)s both/), 0.001, "intro doors");
    near(INTRO.eyes, number(/in-wake 0\.5s .*? calc\(([\d.]+)s/), 0.001, "eyes");
    near(INTRO.eyeGap, number(/in-wake .*? var\(--i\) \* ([\d.]+)s/), 0.001, "eye gap");
    near(INTRO.ghost, number(/animation: in-ghost [\d.]+s .*?\) ([\d.]+)s both/), 0.001, "ghost");
    near(INTRO.letters, number(/in-slam .*? calc\(([\d.]+)s/) + 0.6 * number(/in-slam ([\d.]+)s/), 0.001, "letters");
    near(INTRO.letterGap, number(/in-slam .*? var\(--i\) \* ([\d.]+)s/), 0.001, "letter gap");
    const trip = number(/door-trip-l ([\d.]+)s/);
    near(RIDE.shut, 0.14 * trip, 0.001, "doors shut");
    near(RIDE.open, 0.82 * trip, 0.001, "doors open");
    near(RIDE.reelStart, number(/animation: reel [\d.]+s .*?\) ([\d.]+)s both/), 0.001, "reel start");
    near(RIDE.reelLength, number(/animation: reel ([\d.]+)s/), 0.001, "reel length");
    const hunt = number(/hunt-a ([\d.]+)s/);
    near(HUNT.length, hunt, 0.001, "hunt");
    near(HUNT.lock, 0.86 * hunt, 0.001, "lock");
    near(SWAP.land, 0.5 * number(/animation: look-swap ([\d.]+)s/), 0.001, "new outfit lands");
    near(SMOKE.length, number(/veil-lift ([\d.]+)s/), 0.001, "smoke");
    near(SMOKE.word, 0.85 * number(/smoke-word ([\d.]+)s/), 0.01, "word");
  });

  it("puts an audible hit on each of those times", () => {
    const hits: [Cue, number][] = [
      ["intro", INTRO.doors], ["intro", INTRO.letters],
      ["ride", RIDE.shut], ["ride", RIDE.open - 0.02], ["hunt", HUNT.lock], ["smoke", SMOKE.word],
      ["crewWin", 0], ["imposterWin", 0], ["tick", 0], ["time", 0], ["drop", 0.34], ["swap", SWAP.land],
    ];
    for (const [cue, at] of hits) assert.ok(jump(cue, at) > 1.25, `${cue} at ${at}: ${jump(cue, at).toFixed(2)}`);
  });

  it("clicks once per floor digit, inside the roll", () => {
    const ticks = reelTicks();
    assert.equal(ticks.length, RIDE.reelSteps);
    assert.ok(ticks.every((at, i) => at > RIDE.reelStart && at < RIDE.reelStart + RIDE.reelLength && (i === 0 || at > ticks[i - 1]!)));
  });

  it("is heard, never clips and never clicks at the end", () => {
    for (const cue of ALL_CUES) {
      const data = samples(cue);
      let top = 0;
      for (const v of data) { assert.ok(Number.isFinite(v)); top = Math.max(top, Math.abs(v)); }
      assert.ok(top <= 0.851 && top > (cue === "drift" ? 0.01 : 0.08), `${cue} peak ${top}`);
      assert.ok(Math.abs(data[data.length - 1]!) < 0.005, `${cue} end`);
    }
  });
});
