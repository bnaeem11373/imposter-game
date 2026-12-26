let ctx: AudioContext | null = null;
let master: GainNode | null = null;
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

function buzz(freq: number, seconds: number, amount: number, type: OscillatorType, sweep = 0) {
  if (!ctx || !master) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  osc.type = type;
  const now = ctx.currentTime;
  osc.frequency.setValueAtTime(freq, now);
  if (sweep) osc.frequency.linearRampToValueAtTime(freq + sweep, now + seconds);
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(type === "sawtooth" ? 240 : 1400, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(amount, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  osc.start(now);
  osc.stop(now + seconds + 0.05);
}

function cue(kind: "ride" | "arrive" | "reveal") {
  const audio = context();
  if (!audio || !master || musicLevel < 0.02) return;
  void audio.resume();
  if (kind === "ride") {
    buzz(78, 1.5, 0.16, "sawtooth", 54);
    buzz(156, 1.5, 0.05, "triangle", 30);
    return;
  }
  if (kind === "arrive") {
    buzz(523.25, 0.45, 0.12, "sine");
    buzz(784, 0.7, 0.07, "sine");
    return;
  }
  buzz(659.25, 0.55, 0.14, "sine");
  buzz(987.77, 0.8, 0.09, "sine");
  buzz(1318.5, 1.05, 0.05, "triangle");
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
