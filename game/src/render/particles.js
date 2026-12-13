// Feel layer: splash droplets, ripples, landing stars, drifting motes.
// Frozen mid-burst, these are what make a still screenshot look alive.
import { clamp } from "../core/rng.js";

export function splashParticles(G, x, y, count, power = 1) {
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (G.rng() - 0.5) * 1.7;
    const sp = (60 + G.rng() * 240) * power;
    G.particles.push({
      kind: "drop", x, y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      r: 1.5 + G.rng() * 3.4, life: 0.55 + G.rng() * 0.6, t: 0,
      color: G.rng() < 0.3 ? "#ffffff" : "#bfe8f2",
    });
  }
  if (G.particles.length > 700) G.particles.splice(0, G.particles.length - 700);
}
export function burstStars(G, x, y, count) {
  for (let i = 0; i < count; i++) {
    const a = G.rng() * Math.PI * 2;
    const sp = 40 + G.rng() * 130;
    G.particles.push({
      kind: "star", x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      r: 3 + G.rng() * 5, life: 0.8 + G.rng() * 0.7, t: 0, color: "#ffd76a",
      rot: G.rng() * Math.PI,
    });
  }
}
export function addRipple(G, x, y, power = 1) {
  G.ripples.push({ x, y, r: 6, power, t: 0, life: 1.6 });
  if (G.ripples.length > 40) G.ripples.shift();
}
export function updateParticles(G, dt) {
  for (const p of G.particles) {
    p.t += dt;
    if (p.kind === "drop") p.vy += 640 * dt;
    if (p.kind === "star") { p.vy += 90 * dt; p.rot += dt * 4; }
    p.x += p.vx * dt; p.y += p.vy * dt;
  }
  G.particles = G.particles.filter((p) => p.t < p.life);
  for (const r of G.ripples) { r.t += dt; r.r += dt * 90 * r.power; }
  G.ripples = G.ripples.filter((r) => r.t < r.life);
}
export function drawParticles(ctx, G) {
  for (const r of G.ripples) {
    const a = clamp(1 - r.t / r.life, 0, 1) * 0.55;
    ctx.strokeStyle = `rgba(230,250,255,${a})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r, r.r * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.r * 0.62, r.r * 0.14, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const p of G.particles) {
    const a = clamp(1 - p.t / p.life, 0, 1);
    if (p.kind === "star") {
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const rad = i % 2 === 0 ? p.r : p.r * 0.42;
        const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath(); ctx.fill();
      ctx.restore();
    } else {
      ctx.globalAlpha = a * 0.92;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r * 0.72, p.r * 1.25, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
