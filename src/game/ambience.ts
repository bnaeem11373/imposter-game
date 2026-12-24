let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let beat: ReturnType<typeof setInterval> | null = null;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  const drone = (freq: number, type: OscillatorType, amount: number) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    const filter = ctx!.createBiquadFilter();
    osc.type = type;
    osc.frequency.value = freq;
    filter.type = "lowpass";
    filter.frequency.value = 220;
    gain.gain.value = amount;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(master!);
    osc.start();
  };
  drone(55, "sine", 0.22);
  drone(82.5, "triangle", 0.05);
  drone(110, "sine", 0.03);

  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  noise.buffer = buffer;
  noise.loop = true;
  filter.type = "lowpass";
  filter.frequency.value = 280;
  gain.gain.value = 0.012;
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  noise.start();

  const pulse = () => {
    if (!ctx || !master) return;
    const osc = ctx.createOscillator();
    const hit = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 46;
    hit.gain.setValueAtTime(0.0001, ctx.currentTime);
    hit.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.03);
    hit.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45);
    osc.connect(hit);
    hit.connect(master);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  };
  beat = setInterval(pulse, 3200);
  return ctx;
}

export function setAmbience(on: boolean) {
  const audio = ensure();
  if (!audio || !master) return;
  void audio.resume();
  master.gain.cancelScheduledValues(audio.currentTime);
  master.gain.setTargetAtTime(on ? 0.03 : 0, audio.currentTime, 0.4);
  if (!on && beat) {
    /* keep the clock, the master gain is what silences it */
  }
}
