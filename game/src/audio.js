// LANTERN TIDE procedural audio: water laps, a distant bell, the reel's
// click and a soft chime for mercy. WebAudio only, no files.
let ctx = null;
export function ensureAudio() {
  if (ctx) return ctx;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.04, slide = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ctx.currentTime + dur);
  g.gain.setValueAtTime(gain, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
}
export const sfx = {
  cast: () => tone(700, 0.22, 'sine', 0.03, -420),
  bite: () => { tone(880, 0.12, 'triangle', 0.05); tone(1174, 0.18, 'triangle', 0.04); },
  reel: () => tone(240, 0.06, 'square', 0.018, 60),
  caught: () => [659, 880, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.045), i * 110)),
  mercy: () => tone(523, 0.8, 'sine', 0.045, 130),
  bell: () => tone(494, 1.1, 'sine', 0.04),
};
