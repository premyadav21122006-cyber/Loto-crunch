/**
 * Tactile Crunch Engine — 100% synthesized with the Web Audio API.
 * Zero external audio files; works offline.
 */

let ctx: AudioContext | null = null;
let muted = false;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

export function setSoundMuted(value: boolean) {
  muted = value;
}

export function isSoundMuted() {
  return muted;
}

function noiseBuffer(audio: AudioContext, seconds: number): AudioBuffer {
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * seconds), audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

/** Snappy mechanical keycap click — fired on every console key press. */
export function playKeyClick() {
  if (muted) return;
  const audio = getCtx();
  if (!audio) return;
  const now = audio.currentTime;

  // Body: fast square blip sliding down (the "thock").
  const osc = audio.createOscillator();
  osc.type = "square";
  osc.frequency.setValueAtTime(2100, now);
  osc.frequency.exponentialRampToValueAtTime(700, now + 0.035);
  const oscGain = audio.createGain();
  oscGain.gain.setValueAtTime(0.09, now);
  oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
  osc.connect(oscGain).connect(audio.destination);
  osc.start(now);
  osc.stop(now + 0.07);

  // Tick: 12ms noise transient for the mechanical edge.
  const tick = audio.createBufferSource();
  tick.buffer = noiseBuffer(audio, 0.014);
  const bp = audio.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 4200;
  bp.Q.value = 1.4;
  const tickGain = audio.createGain();
  tickGain.gain.setValueAtTime(0.22, now);
  tickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
  tick.connect(bp).connect(tickGain).connect(audio.destination);
  tick.start(now);
}

/** Crispy makhana crunch pop — layered noise bursts + random micro-pops. */
export function playCrunch() {
  if (muted) return;
  const audio = getCtx();
  if (!audio) return;
  const now = audio.currentTime;

  // Main crack: bandpassed noise burst.
  const crack = audio.createBufferSource();
  crack.buffer = noiseBuffer(audio, 0.22);
  const bp = audio.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.setValueAtTime(2600, now);
  bp.frequency.exponentialRampToValueAtTime(900, now + 0.2);
  bp.Q.value = 0.9;
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.3, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
  crack.connect(bp).connect(gain).connect(audio.destination);
  crack.start(now);

  // 2–4 random follow-up pops (the brittle fragment sound).
  const pops = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < pops; i++) {
    const at = now + 0.03 + Math.random() * 0.16;
    const pop = audio.createBufferSource();
    pop.buffer = noiseBuffer(audio, 0.05);
    const pf = audio.createBiquadFilter();
    pf.type = "bandpass";
    pf.frequency.value = 800 + Math.random() * 3600;
    pf.Q.value = 3;
    const pg = audio.createGain();
    pg.gain.setValueAtTime(0.14 + Math.random() * 0.12, at);
    pg.gain.exponentialRampToValueAtTime(0.0001, at + 0.045);
    pop.connect(pf).connect(pg).connect(audio.destination);
    pop.start(at);
  }
}

/** Soft confirmation blip for toasts / success states. */
export function playBlip() {
  if (muted) return;
  const audio = getCtx();
  if (!audio) return;
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(660, now);
  osc.frequency.setValueAtTime(880, now + 0.07);
  const g = audio.createGain();
  g.gain.setValueAtTime(0.08, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
  osc.connect(g).connect(audio.destination);
  osc.start(now);
  osc.stop(now + 0.2);
}
