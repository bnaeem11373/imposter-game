/**
 * The sound of every animation, drawn sample by sample so each hit can sit exactly on its picture.
 * All times are seconds from the moment the matching animation starts in styles.css.
 * If you move a keyframe there, move it here. cues.test.ts checks that the two agree.
 */
export const RATE = 32000;

export type Cue =
  | "intro" | "arrive" | "ride" | "step" | "smoke" | "opening"
  | "hunt" | "crewWin" | "imposterWin" | "drop" | "pick" | "drift" | "tick" | "time" | "ding" | "swap";

export const INTRO = { seam: 0.42, doors: 0.45, doorsEnd: 1.2, eyes: 0.95, eyeGap: 0.14, ghost: 0.95, ghostNear: 1.96, letters: 2.452, letterGap: 0.065, letterCount: 8, redEyes: 3.22 };
export const RIDE = { shut: 0.42, rumbleEnd: 2.29, beams: 0.42, beamGap: 0.31, beamCount: 6, reelStart: 0.4, reelLength: 2.1, reelSteps: 11, open: 2.46 };
export const HUNT = { doors: 0.18, turns: [0.84, 1.56, 2.16], lock: 2.58, length: 3 };
export const SWAP = { land: 0.2 };
export const SMOKE = { clear: 1.02, word: 1.44, length: 1.9 };

type Point = [at: number, value: number];

/** Straight lines between points. */
function level(points: Point[], t: number) {
  if (t <= points[0]![0]) return points[0]![1];
  for (let i = 1; i < points.length; i++) {
    const [at, value] = points[i]!;
    if (t <= at) {
      const [from, start] = points[i - 1]!;
      return start + ((value - start) * (t - from)) / (at - from || 1);
    }
  }
  return points[points.length - 1]![1];
}

class Track {
  readonly data: Float32Array<ArrayBuffer>;
  private seed = 7;
  constructor(seconds: number) {
    this.data = new Float32Array(Math.ceil(seconds * RATE));
  }

  private random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) | 0;
    return this.seed / 2147483648;
  }

  private span(at: number, seconds: number, draw: (t: number) => number) {
    const from = Math.round(at * RATE);
    const count = Math.round(seconds * RATE);
    for (let i = 0; i < count; i++) {
      const index = from + i;
      if (index >= this.data.length) return;
      this.data[index]! += draw(i / RATE);
    }
  }

  /** A struck note: instant start, natural fade. */
  bell(at: number, freq: number, gain: number, fade = 0.5, shine = 0.35) {
    this.span(at, fade * 5, (t) => {
      const env = Math.min(1, t * 400) * Math.exp(-t / fade);
      const w = 2 * Math.PI * freq * t;
      return gain * env * (Math.sin(w) + shine * Math.sin(2 * w) * Math.exp(-t / (fade * 0.5)) + shine * 0.4 * Math.sin(3.01 * w) * Math.exp(-t / (fade * 0.25)));
    });
  }

  /** A body hit: pitch falls fast, like a door or a footstep. */
  thump(at: number, gain: number, from = 130, to = 46, fade = 0.12) {
    let phase = 0;
    this.span(at, fade * 6, (t) => {
      phase += (2 * Math.PI * (to + (from - to) * Math.exp(-t * 32))) / RATE;
      // A little drive gives it overtones that a phone speaker can play.
      return gain * Math.min(1, t * 700) * Math.exp(-t / fade) * Math.tanh(2.2 * Math.sin(phase));
    });
  }

  /** Air: noise through a moving band, with its own loudness curve. */
  air(at: number, gain: Point[], freq: Point[], narrow = 1.1) {
    const length = gain[gain.length - 1]![0];
    let low = 0;
    let band = 0;
    this.span(at, length, (t) => {
      const f = 2 * Math.sin((Math.PI * Math.min(level(freq, t), RATE / 7)) / RATE);
      low += f * band;
      const high = this.random() - low - band / narrow;
      band += f * high;
      return band * level(gain, t);
    });
  }

  /** A held, gliding voice. */
  voice(at: number, gain: Point[], freq: Point[], wobble = 0, rough = 0) {
    const length = gain[gain.length - 1]![0];
    let phase = 0;
    this.span(at, length, (t) => {
      phase += (2 * Math.PI * level(freq, t) * (1 + wobble * Math.sin(2 * Math.PI * 5.5 * t))) / RATE;
      return level(gain, t) * (Math.sin(phase) + rough * Math.sin(2 * phase) + rough * 0.6 * Math.sin(3 * phase));
    });
  }

  doors(at: number, seconds: number, gain = 0.5) {
    this.air(at, [[0, 0], [0.04, gain], [seconds * 0.6, gain * 0.55], [seconds, 0]], [[0, 420], [seconds * 0.4, 950], [seconds, 380]], 2.2);
    this.voice(at, [[0, 0], [0.05, gain * 0.12], [seconds, 0]], [[0, 95], [seconds * 0.5, 150], [seconds, 80]], 0, 0.5);
  }

  finish(peak = 0.85) {
    let top = 0;
    for (const value of this.data) top = Math.max(top, Math.abs(value));
    // Only ever turn a cue down, so quiet ones stay quiet.
    const scale = top > peak ? peak / top : 1;
    const tail = Math.min(this.data.length, Math.round(0.03 * RATE));
    for (let i = 0; i < this.data.length; i++) {
      this.data[i]! *= scale * Math.min(1, (this.data.length - i) / tail);
    }
    return this.data;
  }
}

/** When each digit of the floor counter clicks past, following the reel's own easing. */
export function reelTicks(): number[] {
  const [x1, y1, x2, y2] = [0.45, 0, 0.2, 1];
  const curve = (a: number, b: number, s: number) => 3 * (1 - s) ** 2 * s * a + 3 * (1 - s) * s * s * b + s ** 3;
  const ticks: number[] = [];
  let next = 0.5;
  for (let s = 0; s <= 1 && next < RIDE.reelSteps; s += 0.0005) {
    if (curve(y1, y2, s) * RIDE.reelSteps >= next) {
      ticks.push(RIDE.reelStart + curve(x1, x2, s) * RIDE.reelLength);
      next += 1;
    }
  }
  return ticks;
}

const DRAW: Record<Cue, () => Float32Array<ArrayBuffer>> = {
  intro() {
    const s = new Track(5.2);
    s.voice(0, [[0, 0], [INTRO.seam, 0.3], [0.6, 0]], [[0, 55], [INTRO.seam, 190], [0.6, 210]], 0, 0.6);
    s.air(0, [[0, 0], [INTRO.seam, 0.22], [0.5, 0]], [[0, 800], [INTRO.seam, 3800]], 2);
    s.thump(INTRO.doors, 0.7, 150, 48, 0.16);
    s.doors(INTRO.doors, INTRO.doorsEnd - INTRO.doors, 0.5);
    s.thump(INTRO.doorsEnd - 0.05, 0.4, 110, 50, 0.1);
    for (let i = 0; i < 5; i++) s.bell(INTRO.eyes + i * INTRO.eyeGap + 0.03, [523, 587, 659, 784, 740][i]!, 0.2, 0.16);
    const near = INTRO.ghostNear - INTRO.ghost;
    s.air(INTRO.ghost, [[0, 0], [near * 0.5, 0.16], [near, 0.75], [near + 0.3, 0.2], [2.1, 0]], [[0, 280], [near, 1500], [near + 0.35, 520], [2.1, 300]], 2);
    s.voice(INTRO.ghost, [[0, 0], [near, 0.2], [near + 0.5, 0.07], [2.1, 0]], [[0, 300], [near, 620], [near + 0.25, 430], [2.1, 390]], 0.025);
    for (let i = 0; i < INTRO.letterCount; i++) {
      const at = INTRO.letters + i * INTRO.letterGap;
      const last = i === INTRO.letterCount - 1;
      s.thump(at, last ? 1 : 0.55, last ? 170 : 210, last ? 42 : 75, last ? 0.3 : 0.06);
      s.air(at, [[0, 0.5], [0.05, 0]], [[0, 2600], [0.05, 1200]], 1);
    }
    for (const [i, freq] of [220, 329.63, 440, 659.25].entries()) s.bell(2.907, freq, 0.16 - i * 0.02, 0.8);
    // The imposter's eyes: two notes that do not belong together.
    s.voice(INTRO.redEyes, [[0, 0], [0.02, 0.24], [0.5, 0.15], [1.5, 0]], [[0, 196], [1.5, 185]], 0.006, 0.5);
    s.voice(INTRO.redEyes, [[0, 0], [0.02, 0.2], [0.5, 0.12], [1.5, 0]], [[0, 277], [1.5, 262]], 0.006, 0.4);
    return s.finish();
  },
  arrive() {
    const s = new Track(1.9);
    s.bell(0.05, 880, 0.26, 0.3);
    s.bell(0.2, 1174.66, 0.26, 0.4);
    s.doors(0.375, 0.8);
    s.thump(1.15, 0.35, 110, 50, 0.1);
    return s.finish();
  },
  ride() {
    const s = new Track(3.5);
    s.doors(0, RIDE.shut, 0.45);
    s.thump(RIDE.shut, 0.75, 150, 46, 0.16);
    const travel = RIDE.rumbleEnd - RIDE.shut;
    s.air(RIDE.shut, [[0, 0], [0.15, 0.85], [travel - 0.3, 0.75], [travel, 0]], [[0, 110], [0.5, 210], [travel, 130]], 1.6);
    s.voice(RIDE.shut, [[0, 0], [0.25, 0.13], [travel - 0.35, 0.13], [travel, 0]], [[0, 90], [0.5, 138], [travel - 0.4, 138], [travel, 82]], 0.004, 0.6);
    for (let i = 0; i < RIDE.beamCount; i++) {
      s.air(RIDE.beams + i * RIDE.beamGap, [[0, 0], [0.17, 0.34], [0.34, 0]], [[0, 700], [0.17, 1900], [0.34, 600]], 2);
    }
    for (const at of reelTicks()) s.air(at, [[0, 0.6], [0.018, 0]], [[0, 3200], [0.018, 2400]], 3);
    s.bell(RIDE.open - 0.02, 880, 0.3, 0.3);
    s.bell(RIDE.open + 0.13, 1174.66, 0.28, 0.4);
    s.doors(RIDE.open, 0.54, 0.45);
    return s.finish();
  },
  step() {
    const s = new Track(0.9);
    s.air(0, [[0, 0], [0.14, 0.42], [0.5, 0]], [[0, 350], [0.16, 1100], [0.5, 420]], 1.8);
    s.thump(0.3, 0.5, 120, 52, 0.09);
    return s.finish();
  },
  smoke() {
    // Crew and imposters must hear exactly the same thing.
    const s = new Track(3.4);
    s.air(0, [[0, 0], [0.3, 0.2], [SMOKE.clear, 0.16], [SMOKE.length, 0]], [[0, 900], [0.6, 2100], [SMOKE.length, 3600]], 1);
    for (const [i, freq] of [440, 554.37, 659.25].entries()) s.bell(SMOKE.clear + i * 0.14, freq, 0.13, 0.4);
    s.bell(SMOKE.word, 880, 0.2, 0.55);
    return s.finish();
  },
  opening() {
    const s = new Track(1);
    s.thump(0, 0.4, 120, 50, 0.1);
    s.doors(0.21, 0.49);
    return s.finish();
  },
  hunt() {
    const s = new Track(HUNT.length + 0.3);
    s.doors(HUNT.doors, 0.4, 0.4);
    s.voice(0, [[0, 0], [0.5, 0.12], [HUNT.lock, 0.24], [HUNT.lock + 0.04, 0]], [[0, 82], [HUNT.lock, 110]], 0.008, 0.7);
    s.voice(0.3, [[0, 0], [1, 0.05], [HUNT.lock - 0.3, 0.14], [HUNT.lock - 0.26, 0]], [[0, 233], [HUNT.lock - 0.3, 466]], 0.012, 0.3);
    for (const turn of HUNT.turns) s.air(turn - 0.34, [[0, 0], [0.26, 0.36], [0.5, 0]], [[0, 420], [0.26, 1300], [0.5, 500]], 2);
    s.thump(HUNT.lock, 0.95, 190, 58, 0.13);
    s.air(HUNT.lock, [[0, 0.8], [0.05, 0]], [[0, 2400], [0.05, 900]], 2);
    return s.finish();
  },
  crewWin() {
    const s = new Track(3);
    s.thump(0, 1, 150, 40, 0.34);
    s.air(0, [[0, 0.5], [0.5, 0]], [[0, 1400], [0.5, 200]], 1);
    for (const [i, freq] of [392, 493.88, 587.33, 783.99].entries()) s.bell(0.16 + i * 0.12, freq, 0.24, i === 3 ? 0.7 : 0.35);
    s.thump(0.48, 0.45, 120, 50, 0.12);
    return s.finish();
  },
  imposterWin() {
    const s = new Track(3);
    s.thump(0, 1, 150, 36, 0.4);
    s.air(0, [[0, 0.5], [0.6, 0]], [[0, 1200], [0.6, 160]], 1);
    for (const [i, freq] of [392, 369.99, 311.13, 233.08].entries()) s.bell(0.16 + i * 0.15, freq, 0.24, i === 3 ? 0.7 : 0.35, 0.5);
    s.voice(0.16, [[0, 0], [0.1, 0.14], [1.2, 0.1], [2, 0]], [[0, 116.5], [2, 110]], 0.01, 0.7);
    s.thump(0.48, 0.45, 120, 46, 0.12);
    return s.finish();
  },
  drop() {
    const s = new Track(1);
    s.air(0, [[0, 0], [0.16, 0.3], [0.34, 0]], [[0, 1200], [0.34, 350]], 1.8);
    s.thump(0.34, 0.8, 130, 44, 0.15);
    return s.finish();
  },
  pick() {
    const s = new Track(2.6);
    s.air(0, [[0, 0], [0.35, 0.3], [0.9, 0]], [[0, 300], [0.4, 1400], [0.9, 500]], 2);
    s.voice(0, [[0, 0], [0.3, 0.2], [1.4, 0]], [[0, 330], [0.45, 660], [1.4, 590]], 0.03);
    s.bell(0.34, 659.25, 0.22, 0.45);
    s.bell(0.48, 987.77, 0.18, 0.6);
    return s.finish();
  },
  drift() {
    // People are talking over this one, so it stays a breath.
    const s = new Track(2.7);
    s.air(0, [[0, 0], [1.1, 0.1], [2.6, 0]], [[0, 350], [1.2, 900], [2.6, 380]], 2);
    s.voice(0.2, [[0, 0], [1, 0.03], [2.3, 0]], [[0, 440], [1, 560], [2.3, 430]], 0.03);
    return s.finish();
  },
  tick() {
    const s = new Track(0.6);
    s.thump(0, 0.6, 120, 55, 0.07);
    s.thump(0.17, 0.35, 105, 50, 0.07);
    s.bell(0, 1046.5, 0.14, 0.05);
    return s.finish();
  },
  time() {
    const s = new Track(2.4);
    s.thump(0, 0.7, 140, 42, 0.25);
    s.bell(0, 311.13, 0.34, 0.7, 0.6);
    s.bell(0, 466.16, 0.22, 0.6, 0.6);
    s.bell(0.28, 311.13, 0.3, 0.7, 0.6);
    return s.finish();
  },
  swap() {
    const s = new Track(0.8);
    s.air(0, [[0, 0], [0.09, 0.4], [SWAP.land, 0.1], [0.34, 0]], [[0, 700], [0.1, 2600], [0.34, 900]], 1.6);
    s.thump(SWAP.land, 0.45, 190, 80, 0.06);
    s.bell(SWAP.land, 987.77, 0.16, 0.12);
    return s.finish();
  },
  ding() {
    const s = new Track(1.4);
    s.bell(0, 880, 0.3, 0.3);
    s.bell(0.13, 1174.66, 0.28, 0.35);
    return s.finish();
  },
};

const drawn = new Map<Cue, Float32Array<ArrayBuffer>>();

export function samples(cue: Cue): Float32Array<ArrayBuffer> {
  let data = drawn.get(cue);
  if (!data) drawn.set(cue, (data = DRAW[cue]()));
  return data;
}

export const ALL_CUES = Object.keys(DRAW) as Cue[];
