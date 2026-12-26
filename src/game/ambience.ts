let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let cues: GainNode | null = null;
let step = 0;
let timer: ReturnType<typeof setInterval> | null = null;
let musicLevel = 0.35;
let voiceLevel = 1;
const voiceListeners = new Set<(level: number) => void>();

const PHRASE = [220, 261.63, 329.63, 293.66, 246.94, 196];

function context() {
  if (ctx && master) return ctx;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = musicLevel;
  master.connect(ctx.destination);
  cues = ctx.createGain();
  cues.gain.value = 0.7;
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

let pending: "ride" | "arrive" | "reveal" | null = null;

function buzz(freq: number, seconds: number, amount: number, type: OscillatorType, sweep = 0) {
  if (!ctx || !cues) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  const now = ctx.currentTime;
  osc.frequency.setValueAtTime(freq, now);
  if (sweep) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + sweep), now + seconds);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(amount, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(gain);
  gain.connect(cues);
  osc.start(now);
  osc.stop(now + seconds + 0.05);
}

function sound(kind: "ride" | "arrive" | "reveal") {
  if (kind === "ride") {
    buzz(196, 1.3, 0.55, "square", 220);
    buzz(392, 1.3, 0.28, "triangle", 200);
    return;
  }
  if (kind === "arrive") {
    buzz(880, 0.55, 0.5, "square");
    buzz(1318, 0.8, 0.28, "triangle");
    return;
  }
  buzz(523, 0.7, 0.5, "square");
  buzz(784, 0.95, 0.36, "square");
  buzz(1046, 1.2, 0.22, "triangle");
}

async function cue(kind: "ride" | "arrive" | "reveal") {
  const audio = context();
  if (!audio || !master || musicLevel < 0.02) return;
  pending = kind;
  try { await audio.resume(); } catch { return; }
  if (audio.state !== "running" || pending !== kind) return;
  pending = null;
  sound(kind);
}

export function unlockAudio() {
  const audio = context();
  if (!audio) return;
  void audio.resume().then(() => {
    if (audio.state === "running" && pending) {
      const next = pending;
      pending = null;
      sound(next);
    }
  });
}

export function playRide() {
  cue("ride");
}

export function playArrive() {
  cue("arrive");
}

export function playReveal() {
  cue("reveal");
}

function ensure() {
  const audio = context();
  if (!audio || timer) return audio;
  tone(110, 12, 0.16);
  tone(164.81, 12, 0.08);
  const play = () => {
    tone(110, 8, 0.1);
    tone(164.81, 8, 0.05);
    const note = PHRASE[step % PHRASE.length] ?? 220;
    step += 1;
    tone(note, 3.4, 0.22);
  };
  play();
  timer = setInterval(play, 3600);
  return audio;
}

export function setMusicVolume(level: number) {
  musicLevel = Math.min(1, Math.max(0, level));
  const audio = ensure();
  if (!audio || !master) return;
  void audio.resume();
  master.gain.cancelScheduledValues(audio.currentTime);
  master.gain.setTargetAtTime(musicLevel, audio.currentTime, 0.15);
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
