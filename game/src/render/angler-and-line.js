// The pier, the angler, the rod and — most importantly — the line. The line
// is the game's instrument panel: slack it sags, tight it sings straight and
// changes colour, and the rod bends by exactly how hard the fish is pulling.
import { VIEW } from "../core/state.js";
import { lureById } from "../data/lures.js";
import { clamp } from "../core/rng.js";

export function drawPier(ctx, G) {
  const y = VIEW.waterY;
  // Pilings into the water with reflections.
  for (const px of [36, 118, 200, 272]) {
    ctx.fillStyle = "rgba(52,38,26,0.55)";
    ctx.fillRect(px, y, 15, 150);
    ctx.fillStyle = "#5e4630";
    ctx.fillRect(px, y - 96, 15, 100);
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.fillRect(px + 2, y - 96, 3, 100);
  }
  // Planks.
  for (let i = 0; i < 9; i++) {
    const x = i * 36;
    ctx.fillStyle = i % 2 ? "#7a5c3a" : "#86663f";
    ctx.fillRect(x, y - 108, 34, 13);
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(x, y - 97, 34, 2);
    ctx.fillStyle = "rgba(40,26,14,0.8)";
    ctx.beginPath(); ctx.arc(x + 6, y - 101, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 28, y - 101, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#4a3520";
  ctx.fillRect(0, y - 95, 316, 7);
  // Bucket, tackle box, lantern.
  ctx.fillStyle = "#8a94a0";
  ctx.beginPath();
  ctx.moveTo(52, y - 108); ctx.lineTo(58, y - 76); ctx.lineTo(86, y - 76); ctx.lineTo(92, y - 108);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#aeb8c2";
  ctx.fillRect(50, y - 112, 44, 6);
  ctx.fillStyle = "#2e6b4f";
  roundBox(ctx, 104, y - 132, 52, 24, 4); ctx.fill();
  ctx.fillStyle = "#e8b34b";
  ctx.fillRect(124, y - 132, 12, 6);
  if (G.timeId === "night" || G.timeId === "dusk") {
    const glow = ctx.createRadialGradient(292, y - 128, 4, 292, y - 128, 92);
    glow.addColorStop(0, "rgba(255,196,96,0.75)");
    glow.addColorStop(1, "rgba(255,196,96,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(196, y - 224, 192, 192);
  }
  ctx.fillStyle = "#33302a";
  roundBox(ctx, 282, y - 146, 20, 30, 4); ctx.fill();
  ctx.fillStyle = G.timeId === "noon" ? "#cfd8dc" : "#ffd76a";
  roundBox(ctx, 286, y - 140, 12, 18, 3); ctx.fill();
  // Coiled spare line + net leaning on the rail.
  ctx.strokeStyle = "rgba(240,240,230,0.75)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(238, y - 104, 15 - i * 3.4, 4.6 - i, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = "#6b4f30";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(24, y - 108); ctx.lineTo(52, y - 196); ctx.stroke();
  ctx.strokeStyle = "rgba(220,230,235,0.8)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(60, y - 208, 24, 30, 0.5, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 0.8;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(60 + i * 9 - 12, y - 232); ctx.lineTo(60 + i * 9 + 12, y - 184); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(38, y - 208 + i * 11); ctx.lineTo(82, y - 208 + i * 11); ctx.stroke();
  }
}
function roundBox(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function rodBend(G) {
  if (G.phase === "fight") return clamp(G.tension, 0, 1.15);
  if (G.phase === "charging") return G.castPower * 0.75;
  if (G.phase === "bite-window") return 0.55;
  return 0.08;
}
export function rodTip(G) {
  const bend = rodBend(G);
  return {
    x: VIEW.rodTipX + bend * 34,
    y: VIEW.rodTipY + bend * 52,
    bend,
  };
}

export function drawAngler(ctx, G) {
  const baseX = 196, baseY = VIEW.waterY - 108;
  const bend = rodBend(G);
  const lean = G.phase === "fight" ? bend * 9 : G.phase === "charging" ? -G.castPower * 7 : Math.sin(G.t * 0.8) * 1.6;
  ctx.save();
  ctx.translate(baseX, baseY);
  // Shadow + boots.
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.beginPath(); ctx.ellipse(4, 3, 34, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3a2e22";
  ctx.fillRect(-14, -8, 15, 8); ctx.fillRect(7, -8, 16, 8);
  // Legs (waders).
  ctx.fillStyle = "#4a5e52";
  ctx.beginPath();
  ctx.moveTo(-13, -6); ctx.lineTo(-9, -58); ctx.lineTo(0, -58); ctx.lineTo(-1, -6);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(4, -6); ctx.lineTo(5, -58); ctx.lineTo(15, -56); ctx.lineTo(17, -6);
  ctx.closePath(); ctx.fill();
  // Torso: waxed jacket, leaning into the fight.
  ctx.save();
  ctx.translate(2, -56);
  ctx.rotate(lean * 0.006);
  const jacket = ctx.createLinearGradient(-20, -62, 24, 0);
  jacket.addColorStop(0, "#8a5a34");
  jacket.addColorStop(1, "#6b4226");
  ctx.fillStyle = jacket;
  ctx.beginPath();
  ctx.moveTo(-17, 2);
  ctx.quadraticCurveTo(-21, -38, -12, -58);
  ctx.quadraticCurveTo(2, -68, 16, -56);
  ctx.quadraticCurveTo(22, -30, 18, 2);
  ctx.closePath(); ctx.fill();
  // Vest pockets + zip.
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fillRect(-13, -34, 10, 12); ctx.fillRect(6, -34, 10, 12);
  ctx.strokeStyle = "rgba(255,230,190,0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(2, -60); ctx.lineTo(2, 0); ctx.stroke();
  // Head, beard, hat.
  ctx.fillStyle = "#e0ac82";
  ctx.beginPath(); ctx.arc(4, -22, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8e2d4";
  ctx.beginPath();
  ctx.moveTo(-8, -16);
  ctx.quadraticCurveTo(4, 8, 16, -16);
  ctx.quadraticCurveTo(10, -8, 4, -8);
  ctx.quadraticCurveTo(-3, -8, -8, -16);
  ctx.fill();
  ctx.fillStyle = "#5e4630";
  ctx.beginPath(); ctx.ellipse(4, -34, 23, 6, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-10, -34);
  ctx.quadraticCurveTo(4, -52, 18, -34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#d63a2e";
  ctx.fillRect(-10, -38, 28, 4);
  // Eye looking down the line.
  ctx.fillStyle = "#241a12";
  ctx.beginPath(); ctx.arc(12, -23, 2, 0, Math.PI * 2); ctx.fill();
  // Arms to the rod grip.
  const gripX = 34, gripY = -44 - bend * 6;
  ctx.strokeStyle = "#7a4e2c";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(12, -52); ctx.quadraticCurveTo(30, -50, gripX, gripY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-8, -48); ctx.quadraticCurveTo(12, -34, gripX - 8, gripY + 9); ctx.stroke();
  ctx.fillStyle = "#e0ac82";
  ctx.beginPath(); ctx.arc(gripX, gripY, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(gripX - 9, gripY + 10, 5.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();

  drawRod(ctx, G);
}

export function drawRod(ctx, G) {
  const tip = rodTip(G);
  const gripX = 232, gripY = VIEW.waterY - 108 - 100;
  // Blank: a tapered curve that bends toward the fish.
  const midX = (gripX + tip.x) / 2 + tip.bend * 26;
  const midY = (gripY + tip.y) / 2 - 16 + tip.bend * 30;
  for (let pass = 0; pass < 2; pass++) {
    ctx.strokeStyle = pass === 0 ? "#3a2a1a" : "#8a6a42";
    ctx.lineWidth = pass === 0 ? 5.4 : 3.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(gripX - 16, gripY + 18);
    ctx.quadraticCurveTo(midX, midY, tip.x, tip.y);
    ctx.stroke();
  }
  // Guides.
  ctx.strokeStyle = "rgba(220,226,232,0.9)";
  ctx.lineWidth = 1.6;
  for (const t of [0.32, 0.55, 0.76, 0.92]) {
    const x = quad(gripX, midX, tip.x, t);
    const y = quad(gripY, midY, tip.y, t);
    ctx.beginPath(); ctx.arc(x, y + 4, 3.6 - t * 1.6, 0, Math.PI * 2); ctx.stroke();
  }
  // Reel.
  ctx.fillStyle = "#2e3438";
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 16, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#c8b088";
  ctx.beginPath(); ctx.arc(gripX - 4, gripY + 16, 6.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#2e3438";
  ctx.lineWidth = 3;
  const spin = G.phase === "fight" ? G.t * 9 : 0.6;
  ctx.beginPath();
  ctx.moveTo(gripX - 4, gripY + 16);
  ctx.lineTo(gripX - 4 + Math.cos(spin) * 15, gripY + 16 + Math.sin(spin) * 15);
  ctx.stroke();
  ctx.fillStyle = "#8a5a34";
  ctx.beginPath(); ctx.arc(gripX - 4 + Math.cos(spin) * 15, gripY + 16 + Math.sin(spin) * 15, 3.6, 0, Math.PI * 2); ctx.fill();
}
function quad(a, b, c, t) {
  const u = 1 - t;
  return u * u * a + 2 * u * t * b + t * t * c;
}

export function drawLineAndLure(ctx, G) {
  const tip = rodTip(G);
  const lure = G.lure;
  const tension = G.phase === "fight" ? clamp(G.tension, 0, 1.15) : G.phase === "bite-window" ? 0.6 : 0.12;
  // Sag when slack, ruler-straight and humming when tight.
  const sag = (1 - clamp(tension, 0, 1)) * 66;
  const midX = (tip.x + lure.x) / 2;
  const midY = (tip.y + lure.y) / 2 + sag;
  const danger = tension > 0.86;
  ctx.strokeStyle = danger ? "rgba(255,90,70,0.95)" : tension > 0.55 ? "rgba(255,240,200,0.95)" : "rgba(240,248,250,0.8)";
  ctx.lineWidth = danger ? 2.6 : 1.9;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  if (tension > 0.72) {
    // Vibration shimmer on a singing line.
    const steps = 26;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const x = quad(tip.x, midX, lure.x, t);
      const y = quad(tip.y, midY, lure.y, t) + Math.sin(t * 40 + G.t * 60) * 1.1 * tension;
      ctx.lineTo(x, y);
    }
  } else {
    ctx.quadraticCurveTo(midX, midY, lure.x, lure.y);
  }
  ctx.stroke();
  drawLure(ctx, G, lure.x, lure.y);
  // Bobber at the surface while waiting; dives on the bite.
  if (G.lure.inWater && G.phase !== "fight") {
    const dive = G.phase === "bite-window" ? 13 : (G.nibbleFlash > 0 ? 5 : 0);
    const bx = lure.x, by = VIEW.waterY - 3 + dive + Math.sin(G.t * 3) * 1.8;
    ctx.strokeStyle = "rgba(240,248,250,0.55)";
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(lure.x, lure.y); ctx.stroke();
    ctx.fillStyle = "#f4f0e2";
    ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d63a2e";
    ctx.beginPath(); ctx.arc(bx, by, 7, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#33302a";
    ctx.fillRect(bx - 1.2, by - 15, 2.4, 9);
  }
}

export function drawLure(ctx, G, x, y, scale = 1) {
  const lure = lureById(G.lureId);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(Math.sin(G.t * 3.2) * 0.24);
  // Flash halo: the thing fish actually see.
  const halo = ctx.createRadialGradient(0, 0, 1, 0, 0, 26);
  halo.addColorStop(0, `rgba(255,246,210,${0.34 * lure.flash})`);
  halo.addColorStop(1, "rgba(255,246,210,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(-28, -28, 56, 56);
  if (lure.shape === "spoon") {
    ctx.fillStyle = lure.color;
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 6.4, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lure.accent;
    ctx.beginPath(); ctx.ellipse(-3, -2, 7, 3, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (lure.shape === "spinner") {
    ctx.strokeStyle = "#c8ccd2"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(12, 0); ctx.stroke();
    ctx.fillStyle = lure.color;
    ctx.beginPath(); ctx.ellipse(-4, -5, 10, 5, -0.7 + Math.sin(G.t * 14) * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d63a2e";
    ctx.beginPath(); ctx.arc(7, 0, 4.4, 0, Math.PI * 2); ctx.fill();
  } else if (lure.shape === "fly") {
    ctx.strokeStyle = lure.accent; ctx.lineWidth = 1.6;
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-12 + i * 2.4, -8 + Math.abs(i - 3) * 2.6);
      ctx.stroke();
    }
    ctx.fillStyle = lure.color;
    ctx.beginPath(); ctx.ellipse(2, 1, 8, 3.6, 0.3, 0, Math.PI * 2); ctx.fill();
  } else if (lure.shape === "crank" || lure.shape === "shad") {
    ctx.fillStyle = lure.color;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.quadraticCurveTo(-2, -8, 10, -3);
    ctx.quadraticCurveTo(15, 0, 10, 3.6);
    ctx.quadraticCurveTo(-2, 8, -14, 0);
    ctx.fill();
    ctx.fillStyle = lure.accent;
    ctx.beginPath(); ctx.ellipse(2, 2.4, 8, 2.8, 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#14202a";
    ctx.beginPath(); ctx.arc(9, -1.6, 1.9, 0, Math.PI * 2); ctx.fill();
    if (lure.shape === "crank") {
      ctx.strokeStyle = "rgba(220,240,255,0.8)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(12, 2); ctx.lineTo(19, 7); ctx.stroke();
    }
  } else if (lure.shape === "frog") {
    ctx.fillStyle = lure.color;
    ctx.beginPath(); ctx.ellipse(0, 0, 12, 7.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lure.accent;
    ctx.beginPath(); ctx.ellipse(1, 3.4, 8, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(7, -6, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1, -7.4, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#14202a";
    ctx.beginPath(); ctx.arc(8, -6, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(2, -7.4, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = lure.color; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-10, 2); ctx.quadraticCurveTo(-19, 7, -23, 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-10, 5); ctx.quadraticCurveTo(-18, 11, -22, 8); ctx.stroke();
  } else if (lure.shape === "worm") {
    ctx.strokeStyle = lure.color; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-13, 2);
    ctx.bezierCurveTo(-6, -7, 2, 8, 9, -3);
    ctx.quadraticCurveTo(13, -8, 16, -4);
    ctx.stroke();
    ctx.strokeStyle = lure.accent; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-2, -2); ctx.lineTo(1, 3); ctx.stroke();
  }
  // Treble hook under every lure.
  ctx.strokeStyle = "#d8dde2"; ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(2, 5); ctx.lineTo(2, 11);
  ctx.moveTo(2, 11); ctx.quadraticCurveTo(-4, 15, -6, 9);
  ctx.moveTo(2, 11); ctx.quadraticCurveTo(8, 15, 10, 9);
  ctx.stroke();
  ctx.restore();
}
