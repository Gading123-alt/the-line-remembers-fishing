// LANTERN TIDE entry point: night loop, human input, autopilot cold play,
// deterministic screenshot staging via ?shot=1..4.
import { newNight, cast, reel, decide, tick, autopilotStep } from './state.js';
import { draw } from './render.js';
import { ensureAudio, sfx } from './audio.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot') || 0);
let nightIndex = shot === 4 ? 41 : 7;
let s = newNight(nightIndex);
let view = shot === 2 ? 'campaign' : shot === 3 ? 'codex' : 'battle';
let lastAct = performance.now();
let idleSince = performance.now();

if (shot === 1 || shot === 4) { // stage a rich mid-fight frame
  for (let i = 0; i < 26; i++) autopilotStep(s);
  if (s.phase === 'ready') cast(s);
  tick(s, 1.2);
  if (s.phase === 'fight') { reel(s, 0.18); reel(s, 0.1); }
  s.oil = Math.max(s.oil, shot === 4 ? 34 : 72);
  s.keeperMemory[0] = 4; s.keeperMemory[1] = 3; s.keeperMemory[4] = 2;
}
window.__game = { get state() { return s; }, get view() { return view; } };

canvas.addEventListener('click', () => {
  ensureAudio(); s.manual = true; idleSince = performance.now();
  if (s.over) { nightIndex++; s = newNight(nightIndex); return; }
  if (s.phase === 'ready') { cast(s); sfx.cast(); }
  else if (s.phase === 'fight') { reel(s, 0.18); sfx.reel(); }
  else if (s.phase === 'caught') { decide(s, true); sfx.caught(); }
});
window.addEventListener('keydown', ev => {
  ensureAudio(); s.manual = true; idleSince = performance.now();
  if (ev.key === ' ') { ev.preventDefault();
    if (s.phase === 'ready') { cast(s); sfx.cast(); }
    else if (s.phase === 'fight') { reel(s, 0.18); sfx.reel(); } }
  if (ev.key === 'k' && s.phase === 'caught') { decide(s, true); sfx.caught(); }
  if (ev.key === 'r' && s.phase === 'caught') { decide(s, false); sfx.mercy(); }
  if (ev.key === 'ArrowRight') s.spot = (s.spot + 1) % 18;
  if (ev.key === 'ArrowLeft') s.spot = (s.spot + 17) % 18;
  if (ev.key === 'c') view = view === 'campaign' ? 'battle' : 'campaign';
  if (ev.key === 'x') view = view === 'codex' ? 'battle' : 'codex';
});

function frame(now) {
  const t = shot ? 2.35 : now / 1000;
  const autopilot = !shot && (!s.manual || now - idleSince > 20000);
  if (autopilot && now - lastAct > 480) {
    lastAct = now;
    if (s.over) { sfx.bell(); nightIndex = (nightIndex + 1) % 120; s = newNight(nightIndex); }
    else autopilotStep(s);
  } else if (!shot) tick(s, 0.016);
  s.fx = s.fx.filter(f => (f.t += 0.025) < 1);
  draw(ctx, s, view, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
