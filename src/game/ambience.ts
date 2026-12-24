let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let step = 0;
let timer: ReturnType<typeof setInterval> | null = null;

const PHRASE = [220, 261.63, 329.63, 293.66, 246.94, 196];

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

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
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
  return ctx;
}

let musicLevel = 0.35;
let voiceLevel = 1;
const voiceListeners = new Set<(level: number) => void>();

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
