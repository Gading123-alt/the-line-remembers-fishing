// The Line Remembers — boot, loop, and the action surface every input
// (human, autopilot, screenshot staging) shares. One mechanic: every fish
// is a named individual that remembers the lure that hurt it, so winning
// means reading the lake's memory and rotating what you tie on.
import { createGame, VIEW, setMessage } from "./core/state.js";
import { attachInput, primaryHeld } from "./core/input.js";
import { updateAmbience, sfx } from "./core/audio.js";
import { stockLake, updateSchool } from "./sim/fish-school.js";
import { beginCharge, releaseCast, updateCast, reelInEmpty } from "./sim/cast-and-bite.js";
import { setHook, missBite, updateFight } from "./sim/fight.js";
import { sellAll, buyLure, buyRod, equipLure, cycleLure } from "./sim/day-log.js";
import { drawSky, drawWater } from "./render/sky-and-water.js";
import { drawFish } from "./render/fish-art.js";
import { drawPier, drawAngler, drawLineAndLure } from "./render/angler-and-line.js";
import { drawParticles, updateParticles } from "./render/particles.js";
import { drawHud } from "./render/hud.js";
import { drawPanel, panelClick } from "./render/panels.js";
import { updateFeel, applyShake, drawFlash, drawVignette } from "./feel/shake-flash.js";
import { updateAutopilot } from "./autopilot.js";
import { stageShot } from "./shots.js";
import { spotById, timeById } from "./data/spots.js";

const canvas = document.getElementById("lake");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const params = new URLSearchParams(location.search);
const G = createGame(20261213);
stockLake(G);

const actions = {
  primaryDown() {
    if (G.phase === "idle") beginCharge(G);
    else if (G.phase === "bite-window") setHook(G);
    else if (G.phase === "waiting" || G.phase === "sinking") {
      if (G.waitT > 1.2) reelInEmpty(G);
    }
  },
  primaryUp() {
    if (G.phase === "charging") releaseCast(G);
  },
  onPress(x, y) {
    if (x >= VIEW.panelX) return panelClick(G, x, y, actions);
    return false;
  },
  setSpot(id) {
    if (G.phase === "fight" || G.phase === "bite-window") return;
    G.spotId = id;
    stockLake(G);
    G.phase = "idle";
    G.lure.inWater = false;
    setMessage(G, `${spotById(id).name}: ${spotById(id).blurb}`);
  },
  setTime(id) {
    G.timeId = id;
    setMessage(G, `${timeById(id).name} on the lake. Different hours, different appetites.`);
  },
  setPanel(id) { G.panel = id; },
  equipLure(id) { equipLure(G, id); },
  cycleLure(dir) { cycleLure(G, dir); },
  buyLure(id) { buyLure(G, id); },
  buyRod(id) { buyRod(G, id); },
  equipRod(id) { G.rodId = id; setMessage(G, "Rod swapped. The fish will notice the difference before you do."); },
  sellAll() { sellAll(G); },
  toggleAutopilot() {
    G.autopilot = !G.autopilot;
    setMessage(G, G.autopilot
      ? "Autopilot angler on — watch it rotate lures the lake hasn't burned. Press A to take the rod back."
      : "Rod back in your hands. Hold SPACE to charge a cast.");
    if (G.autopilot) sfx.coin();
  },
};
attachInput(G, canvas, actions);

if (params.get("autopilot") === "1") G.autopilot = true;
const shot = params.get("shot");
if (shot) stageShot(G, shot);
window.__game = G;
window.__actions = actions;

function update(dt) {
  if (G.frozen) return;
  G.t += dt;
  G.phaseT += dt;
  G.messageT += dt;
  if (G.banner) {
    G.banner.t += dt;
    if (G.banner.t > G.banner.life) G.banner = null;
  }
  updateAutopilot(G, dt, actions);
  updateSchool(G, dt);
  updateCast(G, dt);
  if (G.phase === "bite-window") {
    G.biteTimer -= dt;
    if (G.biteTimer <= 0) missBite(G);
  }
  if (G.phase === "fight") updateFight(G, dt, primaryHeld(G));
  updateParticles(G, dt);
  updateFeel(G, dt);
  updateAmbience(G, dt);
  if (statusEl) {
    statusEl.textContent = JSON.stringify({
      phase: G.phase, catches: G.catches, escapes: G.escapes,
      dayValue: G.dayValue, casts: G.castCount, memoryEvents: G.memoryEvents,
    });
    statusEl.dataset.catches = String(G.catches);
    statusEl.dataset.phase = G.phase;
  }
}

function draw() {
  ctx.save();
  applyShake(ctx, G);
  drawSky(ctx, G);
  drawWater(ctx, G);
  // Fish, deepest first so shallow ones overlap.
  const sorted = [...G.fish].sort((a, b) => b.depth - a.depth);
  for (const fish of sorted) {
    if (fish === G.hooked) continue;
    const nearLure = G.lure.inWater && Math.abs(fish.x - G.lure.x) < 95 && fish.scars > 0;
    drawFish(ctx, G, fish, { nameTag: nearLure && fish.bubbleT <= 0 });
  }
  drawPier(ctx, G);
  drawAngler(ctx, G);
  drawLineAndLure(ctx, G);
  if (G.hooked) drawFish(ctx, G, G.hooked, { nameTag: G.hooked.bubbleT <= 0 && !G.hooked.leapAngle, lengthPx: 64 + G.hooked.length * 150 });
  if (G.biteFish && G.phase === "bite-window") {
    // Exclamation over the biter.
    ctx.save();
    ctx.translate(G.biteFish.x, Math.max(330, G.biteFish.y - 64));
    ctx.fillStyle = "#d63a2e";
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffe9b8"; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 24px Georgia, serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("!", 0, 2);
    ctx.restore();
  }
  drawParticles(ctx, G);
  drawFlash(ctx, G);
  ctx.restore();
  drawVignette(ctx);
  drawPanel(ctx, G);
  drawHud(ctx, G);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// Deterministic stepping hook for headless verification (cold-play test).
window.__step = (seconds) => {
  const steps = Math.ceil(seconds / (1 / 60));
  for (let i = 0; i < steps; i++) update(1 / 60);
  draw();
  return { phase: G.phase, catches: G.catches, escapes: G.escapes, dayValue: G.dayValue, casts: G.castCount };
};
if (params.get("step")) window.__step(Number(params.get("step")) || 60);
