import { ALL_CUES, RATE, samples, type Cue } from "./cues";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let cues: GainNode | null = null;
let step = 0;
let timer: ReturnType<typeof setInterval> | null = null;
let musicLevel = 0.35;
let voiceLevel = 1;
let effectsLevel = 1;
const voiceListeners = new Set<(level: number) => void>();

const PHRASE = [220, 261.63, 329.63, 293.66, 246.94, 196];

function context() {
  if (ctx && master) return ctx;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  session();
  ctx = new AC();
  document.addEventListener("visibilitychange", rest);
  master = ctx.createGain();
  master.gain.value = musicLevel;
  master.connect(ctx.destination);
  cues = ctx.createGain();
  cues.gain.value = effectsLevel;
  cues.connect(ctx.destination);
  return ctx;
}

function tone(freq: number, seconds: number, amount: number) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  osc.type = "sine";
  osc.frequency.value = freq;
  filter.type = "lowpass";
  filter.frequency.value = 900;
  const now = ctx.currentTime;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(amount, now + 0.6);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  osc.start(now);
  osc.stop(now + seconds + 0.05);
}

let micLive = false;
let voicesLive = false;

/**
 * Tells an iPhone what kind of sound this is. "ambient" is what games use: it follows the silent switch,
 * plays along with the player's own music, and stays out of the music controls on the lock screen.
 * "playback" would put the game there like a song. Friends talking are left to the phone ("auto"),
 * so they are heard with the silent switch on.
 */
function session() {
  const nav = navigator as Navigator & { audioSession?: { type: string } };
  try {
    const type = micLive ? "play-and-record" : voicesLive ? "auto" : "ambient";
    if (nav.audioSession && nav.audioSession.type !== type) nav.audioSession.type = type;
  } catch { /* older phones */ }
}

/** Call before the mic opens and after it closes. */
export function setMicLive(live: boolean) {
  micLive = live;
  if (ctx) session();
}

/** Call when somebody else in the room turns their mic on, and when the last one turns it off. */
export function setVoicesLive(live: boolean) {
  voicesLive = live;
  if (ctx) session();
}

let resting: ReturnType<typeof setTimeout> | null = null;

/** Stops the sound engine while there is nothing to hear: both switches off, or the game out of sight. */
function rest() {
  if (resting) clearTimeout(resting);
  resting = null;
  if (!ctx) return;
  if (document.hidden) void ctx.suspend().catch(() => {});
  else if (musicLevel > 0 || effectsLevel > 0) void ctx.resume().catch(() => {});
  // Long enough for the fade to finish.
  else resting = setTimeout(() => void ctx?.suspend().catch(() => {}), 700);
}

const buffers = new Map<Cue, AudioBuffer>();

function bufferOf(audio: AudioContext, cue: Cue) {
  let buffer = buffers.get(cue);
  if (!buffer) {
    const data = samples(cue);
    buffer = audio.createBuffer(1, data.length, RATE);
    buffer.copyToChannel(data, 0);
    buffers.set(cue, buffer);
  }
  return buffer;
}

/** With motion turned off there is nothing to follow, so long soundtracks become a single chime. */
const STILL: Partial<Record<Cue, Cue | null>> = {
  intro: null, hunt: null, step: null, drop: null, drift: null,
  arrive: "ding", ride: "ding", opening: "ding", smoke: null, pick: "ding", swap: null,
};

/** Starts the sound of an animation. Returns a function that fades it out if the animation is cut short. */
export function play(wanted: Cue): () => void {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? STILL[wanted] : undefined;
  const cue = still === undefined ? wanted : still;
  const audio = cue && effectsLevel > 0 && !document.hidden ? context() : null;
  if (!cue || !audio || !cues) return () => {};
  session();
  const out = cues;
  const asked = performance.now();
  let source: AudioBufferSourceNode | null = null;
  let fade: GainNode | null = null;
  let stopped = false;
  const begin = () => {
    if (stopped || source) return;
    const buffer = bufferOf(audio, cue);
    // If the phone took a moment to wake its speaker, join in at the right place.
    const late = (performance.now() - asked) / 1000;
    if (late >= buffer.duration) return;
    source = audio.createBufferSource();
    source.buffer = buffer;
    fade = audio.createGain();
    source.connect(fade).connect(out);
    source.start(0, late);
  };
  if (audio.state === "running") begin();
  else void audio.resume().then(begin, () => {});
  return () => {
    stopped = true;
    if (!source || !fade) return;
    fade.gain.setTargetAtTime(0, audio.currentTime, 0.04);
    source.stop(audio.currentTime + 0.25);
  };
}

/** Browsers keep a page silent until it is touched. Answers whether sound would be heard right now. */
export function soundAllowed(): Promise<boolean> {
  const audio = context();
  if (!audio) return Promise.resolve(true);
  if (audio.state === "running") return Promise.resolve(true);
  return Promise.race([
    audio.resume().then(() => audio.state === "running", () => false),
    new Promise<boolean>((done) => setTimeout(() => done(false), 300)),
  ]);
}

/** Call from a tap. */
export function unlockAudio() {
  const audio = context();
  if (!audio) return;
  session();
  if (audio.state !== "running" && (musicLevel > 0 || effectsLevel > 0)) void audio.resume().catch(() => {});
}

let warmed = false;

/** Draws the sounds ahead of time, one per pause, so none of them has to be made in the moment. */
export function warmSounds() {
  if (warmed) return;
  warmed = true;
  const queue = [...ALL_CUES];
  const next = () => {
    const cue = queue.shift();
    if (!cue) return;
    samples(cue);
    setTimeout(next, 30);
  };
  next();
}

export function setEffectsVolume(level: number) {
  effectsLevel = Math.min(1, Math.max(0, level));
  if (ctx && cues) cues.gain.setTargetAtTime(effectsLevel, ctx.currentTime, 0.03);
  rest();
}

function phrase() {
  // Notes written while the clock stands still would all sound at once later.
  if (!ctx || musicLevel === 0 || ctx.state !== "running") return;
  tone(110, 8, 0.1);
  tone(164.81, 8, 0.05);
  const note = PHRASE[step % PHRASE.length] ?? 220;
  step += 1;
  tone(note, 3.4, 0.22);
}

export function setMusicVolume(level: number) {
  const wasOff = musicLevel === 0 || !timer;
  musicLevel = Math.min(1, Math.max(0, level));
  const audio = context();
  if (!audio || !master) return;
  rest();
  master.gain.cancelScheduledValues(audio.currentTime);
  master.gain.setTargetAtTime(musicLevel, audio.currentTime, 0.15);
  if (!wasOff || musicLevel === 0) return;
  if (timer) clearInterval(timer);
  timer = setInterval(phrase, 3600);
  void audio.resume().then(phrase, () => {});
}

export function setVoiceVolume(level: number) {
  voiceLevel = Math.min(1, Math.max(0, level));
  voiceListeners.forEach((fn) => fn(voiceLevel));
}

export function watchVoice(fn: (level: number) => void) {
  voiceListeners.add(fn);
  fn(voiceLevel);
  return () => {
    voiceListeners.delete(fn);
  };
}
