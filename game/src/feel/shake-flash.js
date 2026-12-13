// Screen shake and flash: the catch must land with weight you can see.
// Shake is trauma-based (decays squared), flash is a warm vignette pulse.
import { clamp } from "../core/rng.js";

export function updateFeel(G, dt) {
  G.shake = Math.max(0, G.shake - dt * 1.9);
  G.flash = Math.max(0, G.flash - dt * 1.6);
}
export function applyShake(ctx, G) {
  if (G.shake <= 0.003) return;
  const s = G.shake * G.shake * 15;
  const dx = Math.sin(G.t * 71) * s;
  const dy = Math.cos(G.t * 83) * s * 0.7;
  ctx.translate(dx, dy);
}
export function drawFlash(ctx, G) {
  if (G.flash <= 0.01) return;
  const a = clamp(G.flash, 0, 0.5);
  const grad = ctx.createRadialGradient(640, 340, 180, 640, 360, 760);
  grad.addColorStop(0, `rgba(255,236,190,${a * 0.55})`);
  grad.addColorStop(1, "rgba(255,236,190,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
}
export function drawVignette(ctx) {
  const grad = ctx.createRadialGradient(640, 350, 420, 640, 360, 860);
  grad.addColorStop(0, "rgba(0,0,0,0)");
  grad.addColorStop(1, "rgba(2,18,26,0.34)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
}
