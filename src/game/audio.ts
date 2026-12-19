/* Tiny 8-bit sound engine: pure WebAudio, no audio files. */

let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function beep(freq: number, t0: number, dur: number, type: OscillatorType = 'square', vol = 0.05) {
  const c = ac();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + t0);
  gain.gain.setValueAtTime(vol, c.currentTime + t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + t0 + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(c.currentTime + t0);
  osc.stop(c.currentTime + t0 + dur + 0.02);
}

function sweep(from: number, to: number, dur: number, vol = 0.045) {
  const c = ac();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(from, c.currentTime);
  osc.frequency.exponentialRampToValueAtTime(to, c.currentTime + dur * 0.9);
  gain.gain.setValueAtTime(vol, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
  osc.connect(gain).connect(c.destination);
  osc.start();
  osc.stop(c.currentTime + dur + 0.02);
}

export const sfx = {
  coin() {
    beep(988, 0, 0.07, 'square', 0.06);
    beep(1319, 0.07, 0.24, 'square', 0.06);
  },
  jump() {
    sweep(240, 700, 0.18);
  },
  hit() {
    beep(160, 0, 0.12, 'square', 0.07);
    beep(95, 0.06, 0.16, 'square', 0.06);
  },
  click() {
    beep(660, 0, 0.05, 'square', 0.035);
  },
  power() {
    [523, 659, 784, 1047].forEach((f, i) => beep(f, i * 0.065, 0.12, 'square', 0.05));
  },
  oneUp() {
    [659, 784, 1319, 1047, 1175, 1319].forEach((f, i) => beep(f, i * 0.085, 0.13, 'square', 0.05));
  },
  gameover() {
    [523, 392, 330, 262].forEach((f, i) => beep(f, i * 0.14, 0.18, 'triangle', 0.07));
  },
  boss() {
    sweep(520, 120, 0.22, 0.06);
  },
};

export type SfxName = keyof typeof sfx;
