// Tiny synthesized lake audio: no files, no network. Water lap, cast whoosh,
// plop, bite tick, reel clicks whose rate follows line tension, splash and a
// soft landing thump. Everything is optional and starts on first input.
let ctx = null;
let master = null;
let lapTimer = 0;

export function ensureAudio(G) {
  if (ctx || !G.soundOn) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  } catch (e) { ctx = null; }
}
function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function noiseBurst(dur, gain = 0.15, lowpass = 1200, delay = 0) {
  if (!ctx || !master) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = lowpass;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(t0);
}
export const sfx = {
  cast() { noiseBurst(0.35, 0.08, 2400); tone(620, 0.3, "sine", 0.03, 180); },
  plop() { tone(320, 0.18, "sine", 0.14, 90); noiseBurst(0.12, 0.1, 900); },
  nibble() { tone(880, 0.06, "triangle", 0.06); },
  bite() { tone(1175, 0.09, "square", 0.07); tone(1568, 0.12, "square", 0.06, null, 0.07); },
  hook() { noiseBurst(0.15, 0.16, 1600); tone(220, 0.2, "triangle", 0.12, 440); },
  reelClick(tension) { tone(1400 + tension * 900, 0.03, "square", 0.025); },
  splash(big = false) { noiseBurst(big ? 0.55 : 0.3, big ? 0.24 : 0.14, big ? 700 : 1000); },
  land() { tone(196, 0.35, "triangle", 0.16); tone(294, 0.4, "triangle", 0.12, null, 0.1); tone(392, 0.55, "triangle", 0.12, null, 0.2); },
  escape() { tone(520, 0.4, "sine", 0.1, 160); noiseBurst(0.3, 0.1, 800, 0.05); },
  coin() { tone(1320, 0.08, "square", 0.05); tone(1760, 0.16, "square", 0.05, null, 0.07); },
  buy() { sfx.coin(); tone(880, 0.2, "triangle", 0.08, null, 0.12); },
  denied() { tone(160, 0.18, "square", 0.06); },
  memory() { tone(740, 0.25, "sine", 0.07, 554); tone(554, 0.35, "sine", 0.06, 415, 0.16); },
};
export function updateAmbience(G, dt) {
  if (!ctx) return;
  lapTimer -= dt;
  if (lapTimer <= 0) {
    lapTimer = 1.6 + Math.random() * 2.2;
    noiseBurst(0.9, 0.028, 520);
    if (G.timeId === "night" && Math.random() < 0.4) tone(2093, 0.12, "sine", 0.015);
    if (G.timeId === "dawn" && Math.random() < 0.5) tone(1568 + Math.random() * 600, 0.14, "sine", 0.02, 1900);
  }
}
