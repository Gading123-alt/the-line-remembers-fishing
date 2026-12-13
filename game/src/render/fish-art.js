// Fish portraiture: each species is drawn from its own body plan — pike are
// long with a duckbill, bass are deep with a huge jaw, catfish wear whiskers,
// sturgeon carry armour scutes, the ghost koi flows like silk. Scars from
// escaped hooks show as pale marks, because this lake remembers.
import { speciesById } from "../data/species.js";
import { clamp } from "../core/rng.js";
import { shade } from "./sky-and-water.js";

const BODY = {
  trout:  { len: 1.0, depth: 0.30, head: 0.22, tail: "fork" },
  bass:   { len: 0.92, depth: 0.44, head: 0.34, tail: "round" },
  pike:   { len: 1.45, depth: 0.24, head: 0.34, tail: "fork" },
  perch:  { len: 0.85, depth: 0.46, head: 0.26, tail: "round" },
  catfish:{ len: 1.1, depth: 0.34, head: 0.36, tail: "fork" },
  koi:    { len: 1.05, depth: 0.36, head: 0.24, tail: "flow" },
  sturgeon:{ len: 1.5, depth: 0.27, head: 0.32, tail: "shark" },
};

export function drawFish(ctx, G, fish, opts = {}) {
  const sp = speciesById(fish.speciesId);
  const plan = BODY[sp.body] || BODY.trout;
  const L = (opts.lengthPx || (64 + fish.length * 118)) * plan.len;
  const D = L * plan.depth;
  const swim = Math.sin(fish.phase * 2.6);
  const wag = swim * 0.16;
  ctx.save();
  ctx.translate(fish.x, fish.y);
  ctx.scale(fish.dir, 1);
  if (fish.leapAngle) ctx.rotate(fish.leapAngle * fish.dir);
  else ctx.rotate(clamp((opts.tilt || 0), -0.5, 0.5));
  const alpha = opts.alpha !== undefined ? opts.alpha : 0.96;
  ctx.globalAlpha = alpha;

  // Tail fin behind the body, wagging with the swim cycle.
  ctx.save();
  ctx.translate(-L * 0.46, 0);
  ctx.rotate(wag);
  ctx.fillStyle = sp.fin;
  ctx.globalAlpha = alpha * 0.9;
  ctx.beginPath();
  if (plan.tail === "fork") {
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-L * 0.2, -D * 0.72, -L * 0.27, -D * 0.78);
    ctx.quadraticCurveTo(-L * 0.16, -D * 0.1, -L * 0.15, 0);
    ctx.quadraticCurveTo(-L * 0.16, D * 0.1, -L * 0.27, D * 0.78);
    ctx.quadraticCurveTo(-L * 0.2, D * 0.72, 0, 0);
  } else if (plan.tail === "flow") {
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-L * 0.24, -D * 0.9, -L * 0.4, -D * 0.5, -L * 0.38, 0);
    ctx.bezierCurveTo(-L * 0.4, D * 0.5, -L * 0.24, D * 0.9, 0, 0);
  } else if (plan.tail === "shark") {
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-L * 0.14, -D * 1.05, -L * 0.3, -D * 1.15);
    ctx.quadraticCurveTo(-L * 0.14, -D * 0.25, -L * 0.1, 0);
    ctx.quadraticCurveTo(-L * 0.16, D * 0.4, -L * 0.2, D * 0.62);
    ctx.quadraticCurveTo(-L * 0.08, D * 0.3, 0, 0);
  } else {
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-L * 0.22, -D * 0.66, -L * 0.3, -D * 0.3, -L * 0.29, 0);
    ctx.bezierCurveTo(-L * 0.3, D * 0.3, -L * 0.22, D * 0.66, 0, 0);
  }
  ctx.closePath(); ctx.fill();
  // Tail rays.
  ctx.strokeStyle = "rgba(0,0,0,0.18)";
  ctx.lineWidth = 1.2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-L * 0.24, i * D * 0.3);
    ctx.stroke();
  }
  ctx.restore();

  // Body silhouette, then clip for gradient + pattern.
  bodyPath(ctx, L, D, sp, plan);
  const grad = ctx.createLinearGradient(0, -D / 2, 0, D / 2);
  grad.addColorStop(0, shade(sp.back, 18));
  grad.addColorStop(0.42, sp.back);
  grad.addColorStop(0.72, sp.stripe);
  grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.save();
  bodyPath(ctx, L, D, sp, plan);
  ctx.clip();
  drawPattern(ctx, sp, L, D, fish);
  // Scale shimmer rows.
  ctx.strokeStyle = "rgba(255,255,255,0.13)";
  ctx.lineWidth = 1.1;
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 9; i++) {
      const sx = -L * 0.38 + i * L * 0.09 + (row % 2) * L * 0.045;
      const sy = -D * 0.3 + row * D * 0.2;
      ctx.beginPath();
      ctx.arc(sx, sy, L * 0.045, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }
  }
  // Lateral line.
  ctx.strokeStyle = "rgba(0,0,0,0.22)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-L * 0.44, 0);
  ctx.quadraticCurveTo(0, D * 0.06, L * 0.34, -D * 0.02);
  ctx.stroke();
  // Scars: pale hook marks near the jaw — one per escape, worn openly.
  for (let i = 0; i < Math.min(4, fish.scars || 0); i++) {
    const sx = L * (0.3 - i * 0.045), sy = D * (0.1 + (i % 2) * 0.14);
    ctx.strokeStyle = "rgba(255,244,220,0.95)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sx - 5, sy - 6);
    ctx.lineTo(sx + 5, sy + 6);
    ctx.moveTo(sx + 5, sy - 6);
    ctx.lineTo(sx - 5, sy + 6);
    ctx.stroke();
  }
  ctx.restore();

  // Dorsal + pectoral fins.
  ctx.fillStyle = sp.fin;
  ctx.globalAlpha = alpha * 0.92;
  ctx.beginPath();
  if (sp.body === "perch" || sp.body === "bass") {
    ctx.moveTo(-L * 0.2, -D * 0.42);
    for (let i = 0; i < 6; i++) {
      ctx.lineTo(-L * 0.2 + i * L * 0.07, -D * (0.72 - i * 0.045));
      ctx.lineTo(-L * 0.16 + i * L * 0.07, -D * 0.44);
    }
  } else if (sp.body === "pike") {
    ctx.moveTo(-L * 0.42, -D * 0.34);
    ctx.quadraticCurveTo(-L * 0.3, -D * 0.85, -L * 0.16, -D * 0.4);
  } else {
    ctx.moveTo(-L * 0.14, -D * 0.44);
    ctx.quadraticCurveTo(L * 0.02, -D * 0.82, L * 0.18, -D * 0.42);
  }
  ctx.closePath(); ctx.fill();
  ctx.save();
  ctx.translate(L * 0.16, D * 0.18);
  ctx.rotate(0.7 + swim * 0.35);
  ctx.beginPath();
  ctx.ellipse(0, D * 0.22, L * 0.055, D * 0.34, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = alpha;

  // Gill curve, eye, mouth.
  ctx.strokeStyle = "rgba(0,0,0,0.3)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(L * 0.24, 0, D * 0.42, -1.15, 1.15);
  ctx.stroke();
  const eyeX = L * 0.36, eyeY = -D * 0.14;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(eyeX, eyeY, Math.max(3.4, D * 0.1), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = sp.id === "walleye" ? "#3a3a2a" : "#14202a";
  ctx.beginPath(); ctx.arc(eyeX + 1, eyeY, Math.max(2, D * 0.058), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath(); ctx.arc(eyeX + 2.4, eyeY - 2.2, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(20,26,30,0.65)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  if (sp.body === "bass") {
    ctx.moveTo(L * 0.5, D * 0.08);
    ctx.quadraticCurveTo(L * 0.36, D * 0.3, L * 0.2, D * 0.2);
  } else if (sp.body === "pike") {
    ctx.moveTo(L * 0.56, D * 0.02);
    ctx.lineTo(L * 0.3, D * 0.12);
    // Teeth.
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 5; i++) {
      const tx = L * (0.52 - i * 0.045);
      ctx.moveTo(tx, D * 0.04);
      ctx.lineTo(tx - 2, D * 0.13);
    }
  } else {
    ctx.moveTo(L * 0.5, D * 0.04);
    ctx.quadraticCurveTo(L * 0.42, D * 0.16, L * 0.33, D * 0.12);
  }
  ctx.stroke();
  if (sp.body === "catfish") {
    ctx.strokeStyle = "rgba(230,238,244,0.85)";
    ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.46, D * 0.08);
      ctx.quadraticCurveTo(L * 0.62, D * (0.1 + s * 0.22), L * 0.72, D * (0.02 + s * 0.42));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(L * 0.44, D * 0.16);
      ctx.quadraticCurveTo(L * 0.56, D * (0.24 + s * 0.16), L * 0.64, D * (0.3 + s * 0.3));
      ctx.stroke();
    }
  }
  ctx.restore();

  if (fish.bubbleT > 0 && fish.bubbleText) drawMemoryBubble(ctx, fish);
  if (opts.nameTag) drawNameTag(ctx, fish, sp);
}

function bodyPath(ctx, L, D, sp, plan) {
  ctx.beginPath();
  if (sp.body === "pike") {
    ctx.moveTo(-L * 0.48, 0);
    ctx.bezierCurveTo(-L * 0.2, -D * 0.52, L * 0.18, -D * 0.46, L * 0.34, -D * 0.3);
    ctx.lineTo(L * 0.58, -D * 0.1); // duckbill
    ctx.lineTo(L * 0.58, D * 0.08);
    ctx.lineTo(L * 0.34, D * 0.26);
    ctx.bezierCurveTo(L * 0.1, D * 0.48, -L * 0.22, D * 0.5, -L * 0.48, 0);
  } else if (sp.body === "sturgeon") {
    ctx.moveTo(-L * 0.48, 0);
    ctx.bezierCurveTo(-L * 0.15, -D * 0.55, L * 0.2, -D * 0.48, L * 0.42, -D * 0.2);
    ctx.lineTo(L * 0.58, D * 0.02);
    ctx.bezierCurveTo(L * 0.3, D * 0.34, -L * 0.1, D * 0.52, -L * 0.48, 0);
  } else {
    ctx.moveTo(-L * 0.48, 0);
    ctx.bezierCurveTo(-L * 0.24, -D * 0.58, L * 0.16, -D * 0.56, L * 0.38, -D * 0.3);
    ctx.bezierCurveTo(L * 0.52, -D * 0.12, L * 0.52, D * 0.14, L * 0.36, D * 0.3);
    ctx.bezierCurveTo(L * 0.12, D * 0.56, -L * 0.26, D * 0.56, -L * 0.48, 0);
  }
  ctx.closePath();
}

function drawPattern(ctx, sp, L, D, fish) {
  const seed = fish.id * 37;
  if (sp.pattern === "bars") {
    ctx.fillStyle = sp.stripe;
    ctx.globalAlpha *= 0.55;
    for (let i = 0; i < 6; i++) {
      const x = -L * 0.36 + i * L * 0.13;
      ctx.beginPath();
      ctx.moveTo(x, -D * 0.55);
      ctx.lineTo(x + L * 0.055, -D * 0.55);
      ctx.lineTo(x + L * 0.02, D * 0.55);
      ctx.lineTo(x - L * 0.035, D * 0.55);
      ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha /= 0.55;
  } else if (sp.pattern === "lateral-band") {
    ctx.fillStyle = sp.stripe;
    ctx.globalAlpha *= 0.7;
    ctx.beginPath();
    ctx.moveTo(-L * 0.48, -D * 0.08);
    ctx.quadraticCurveTo(0, D * 0.1, L * 0.4, -D * 0.04);
    ctx.lineTo(L * 0.4, D * 0.14);
    ctx.quadraticCurveTo(0, D * 0.28, -L * 0.48, D * 0.1);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha /= 0.7;
  } else if (sp.pattern === "patches") {
    ctx.fillStyle = sp.spots;
    const patches = [[-0.28, -0.12, 0.16], [0.02, 0.08, 0.2], [0.28, -0.16, 0.13], [-0.05, -0.28, 0.11]];
    for (const [px, py, pr] of patches) {
      ctx.beginPath();
      ctx.ellipse(px * L, py * D, pr * L * 0.62, pr * D * 1.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === "scutes") {
    ctx.fillStyle = shade(sp.back, -30);
    for (let i = 0; i < 9; i++) {
      const x = -L * 0.4 + i * L * 0.1;
      ctx.beginPath();
      ctx.moveTo(x, -D * 0.34);
      ctx.lineTo(x + L * 0.04, -D * 0.1);
      ctx.lineTo(x, D * 0.14);
      ctx.lineTo(x - L * 0.04, -D * 0.1);
      ctx.closePath(); ctx.fill();
    }
  } else {
    // Speckles / halo spots / bean spots / pale spots / saddles.
    for (let i = 0; i < 46; i++) {
      const x = -L * 0.44 + (((i * 53 + seed) % 100) / 100) * L * 0.86;
      const y = -D * 0.42 + (((i * 29 + seed * 3) % 100) / 100) * D * 0.78;
      const r = 1.8 + ((i * 7) % 4);
      if (sp.pattern === "halo-spots") {
        ctx.fillStyle = "rgba(244,220,170,0.8)";
        ctx.beginPath(); ctx.arc(x, y, r + 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = sp.spots;
      ctx.globalAlpha *= sp.pattern === "bean-spots" ? 0.85 : 0.75;
      ctx.beginPath();
      if (sp.pattern === "bean-spots") ctx.ellipse(x, y, r * 1.9, r * 0.95, 0.5, 0, Math.PI * 2);
      else ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha /= sp.pattern === "bean-spots" ? 0.85 : 0.75;
    }
    if (sp.id === "rainbow-trout") {
      ctx.fillStyle = "rgba(232,106,146,0.5)";
      ctx.beginPath();
      ctx.moveTo(-L * 0.48, -D * 0.1);
      ctx.quadraticCurveTo(0, D * 0.06, L * 0.42, -D * 0.12);
      ctx.lineTo(L * 0.42, D * 0.1);
      ctx.quadraticCurveTo(0, D * 0.26, -L * 0.48, D * 0.08);
      ctx.closePath(); ctx.fill();
    }
  }
}

export function drawMemoryBubble(ctx, fish) {
  const text = fish.bubbleText;
  ctx.save();
  ctx.font = "600 14px Georgia, serif";
  const w = ctx.measureText(text).width + 22;
  const x = clamp(fish.x - w / 2, 318, 968 - w);
  const y = Math.max(316, fish.y - 86);
  ctx.globalAlpha = clamp(fish.bubbleT, 0, 1);
  ctx.fillStyle = "rgba(255,250,238,0.96)";
  ctx.strokeStyle = "rgba(120,84,40,0.8)";
  ctx.lineWidth = 1.6;
  roundRect(ctx, x, y, w, 30, 9);
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(fish.x - 7, y + 30);
  ctx.lineTo(fish.x + 7, y + 30);
  ctx.lineTo(fish.x, y + 42);
  ctx.closePath();
  ctx.fillStyle = "rgba(255,250,238,0.96)";
  ctx.fill();
  ctx.fillStyle = "#5e3a1e";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, x + w / 2, y + 16);
  ctx.restore();
}
export function drawNameTag(ctx, fish, sp) {
  const text = `${fish.name} · ${sp.name}${fish.scars ? " · " + "✕".repeat(Math.min(4, fish.scars)) : ""}`;
  ctx.save();
  ctx.font = "600 13px Georgia, serif";
  const w = ctx.measureText(text).width + 18;
  const x = clamp(fish.x - w / 2, 318, 968 - w);
  const y = fish.y + 44;
  ctx.fillStyle = "rgba(6,34,46,0.72)";
  roundRect(ctx, x, y, w, 24, 7);
  ctx.fill();
  ctx.fillStyle = "#ffe9b8";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, x + w / 2, y + 13);
  ctx.restore();
}
export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
