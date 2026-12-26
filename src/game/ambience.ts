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

function makeWav(notes: { freq: number; at: number }[], seconds: number) {
  const rate = 22050;
  const count = Math.floor(rate * seconds);
  const samples = new Int16Array(count);
  for (let i = 0; i < count; i++) {
    const t = i / rate;
    let sample = 0;
    for (const note of notes) {
      const local = t - note.at;
      if (local < 0) continue;
      const env = Math.min(1, local * 90) * Math.exp(-2.2 * local);
      sample += Math.sin(2 * Math.PI * note.freq * local) * env;
      sample += Math.sin(2 * Math.PI * note.freq * 2 * local) * env * 0.4;
    }
    samples[i] = Math.max(-1, Math.min(1, sample * 0.95)) * 32767;
  }
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const text = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i));
  };
  text(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) view.setInt16(44 + i * 2, samples[i], true);
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
  return `data:audio/wav;base64,${btoa(binary)}`;
}

function clip(url: string) {
  if (typeof Audio === "undefined") return null;
  const audio = new Audio(url);
  audio.preload = "auto";
  audio.volume = 1;
  return audio;
}

const clips = {
  ride: clip(makeWav([{ freq: 247, at: 0 }, { freq: 392, at: 0.28 }, { freq: 523, at: 0.56 }], 1.15)),
  arrive: clip(makeWav([{ freq: 880, at: 0 }, { freq: 1318, at: 0.1 }], 0.7)),
  reveal: clip(makeWav([{ freq: 523, at: 0 }, { freq: 659, at: 0.12 }, { freq: 784, at: 0.24 }, { freq: 1046, at: 0.36 }], 1.15)),
  silent: clip(makeWav([], 0.05)),
};

let lastKind = "";
let lastAt = 0;

function playback() {
  const nav = navigator as Navigator & { audioSession?: { type: string } };
  try {
    if (nav.audioSession) nav.audioSession.type = "playback";
  } catch { /* older phones */ }
}

function playClip(kind: keyof typeof clips) {
  const now = Date.now();
  if (kind === lastKind && now - lastAt < 700) return;
  lastKind = kind;
  lastAt = now;
  playback();
  const audio = clips[kind];
  if (!audio) return;
  audio.volume = 1;
  try { audio.currentTime = 0; } catch { /* not ready yet */ }
  void audio.play().catch(() => {});
}

export function unlockAudio() {
  playback();
  const audio = clips.silent;
  if (!audio) return;
  void audio.play().catch(() => {});
}

export function playRide() {
  playClip("ride");
}

export function playArrive() {
  playClip("arrive");
}

export function playReveal() {
  playClip("reveal");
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
