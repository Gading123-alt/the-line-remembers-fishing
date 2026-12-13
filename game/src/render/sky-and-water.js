// Sky, hills, water: the mood layer. Four times of day repaint the whole
// lake; god-rays, caustic shimmer, weed beds and a pebbled floor give the
// underwater half enough richness that a still frame reads as a place.
import { VIEW } from "../core/state.js";
import { spotById, timeById, WEATHERS } from "../data/spots.js";
import { clamp } from "../core/rng.js";

export function drawSky(ctx, G) {
  const time = timeById(G.timeId);
  const spot = spotById(G.spotId);
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.waterY);
  grad.addColorStop(0, time.sky[0]);
  grad.addColorStop(0.62, time.sky[1]);
  grad.addColorStop(1, time.sky[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.w, VIEW.waterY + 2);

  // Sun or moon, low and warm at the golden hours.
  const sunX = 300 + time.sun * 560;
  const sunY = VIEW.waterY - 34 - time.sun * 190;
  if (G.timeId === "night") {
    ctx.fillStyle = "#f4f0dc";
    ctx.beginPath(); ctx.arc(830, 74, 27, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = time.sky[0];
    ctx.beginPath(); ctx.arc(843, 66, 23, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 90; i++) {
      const x = (i * 173) % 1280, y = (i * 97) % 250;
      ctx.globalAlpha = 0.35 + ((i * 31) % 10) / 16;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  } else {
    const glow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 190);
    glow.addColorStop(0, `rgba(255,224,160,${0.55 + time.warmth * 0.35})`);
    glow.addColorStop(1, "rgba(255,224,160,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
    ctx.fillStyle = "#fff3cf";
    ctx.beginPath(); ctx.arc(sunX, sunY, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffe0a0";
    ctx.beginPath(); ctx.arc(sunX, sunY, 24, 0, Math.PI * 2); ctx.fill();
  }

  // Clouds: slow layered ellipses, tinted by the hour.
  ctx.fillStyle = G.timeId === "night" ? "rgba(40,64,96,0.5)" : "rgba(255,246,230,0.72)";
  for (let i = 0; i < 7; i++) {
    const cx = ((i * 263 + G.t * (4 + i)) % 1420) - 80;
    const cy = 42 + (i % 3) * 44;
    const s = 0.7 + (i % 4) * 0.22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 74 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44 * s, cy + 5, 52 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 48 * s, cy + 7, 46 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Birds at dawn and dusk.
  if (G.timeId === "dawn" || G.timeId === "dusk") {
    ctx.strokeStyle = "rgba(30,40,60,0.75)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const bx = 520 + i * 56 + Math.sin(G.t * 0.4 + i) * 12;
      const by = 84 + (i % 3) * 20 + Math.cos(G.t * 1.7 + i * 2) * 4;
      const flap = Math.sin(G.t * 7 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 11, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 11, by + flap);
      ctx.stroke();
    }
  }

  // Hills and treeline in three depths.
  drawHillLayer(ctx, spot.palette.hill, VIEW.waterY - 66, 0.55, 11);
  drawHillLayer(ctx, shade(spot.palette.hill, -26), VIEW.waterY - 34, 0.85, 29);
  drawTreeline(ctx, G, shade(spot.palette.hill, -48));
}
function drawHillLayer(ctx, color, baseY, alpha, seed) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.waterY + 2);
  for (let x = 0; x <= 1280; x += 32) {
    const y = baseY - Math.abs(Math.sin(x * 0.004 + seed)) * 74 - Math.sin(x * 0.011 + seed * 2) * 18;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(1280, VIEW.waterY + 2);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
}
function drawTreeline(ctx, G, color) {
  ctx.fillStyle = color;
  for (let i = 0; i < 46; i++) {
    const x = (i * 61) % 1300 - 10;
    const h = 30 + ((i * 37) % 34);
    const y = VIEW.waterY + 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 9, y - h);
    ctx.lineTo(x + 18, y);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(x + 7, y - 6, 4, 8);
  }
}

export function drawWater(ctx, G) {
  const time = timeById(G.timeId);
  const spot = spotById(G.spotId);
  const weather = WEATHERS[G.weatherIndex];
  const grad = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.h);
  grad.addColorStop(0, time.water[0]);
  grad.addColorStop(0.35, spot.palette.waterTop);
  grad.addColorStop(1, spot.palette.waterDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, VIEW.waterY, VIEW.w, VIEW.h - VIEW.waterY);

  // Sun path glitter on the surface.
  const sunX = 300 + time.sun * 560;
  for (let i = 0; i < 46; i++) {
    const y = VIEW.waterY + 4 + (i % 9) * 7;
    const spread = 26 + (y - VIEW.waterY) * 1.5;
    const x = sunX + Math.sin(i * 12.9898 + Math.floor(G.t * 2.4) * 0.7) * spread;
    ctx.globalAlpha = clamp(0.5 - (y - VIEW.waterY) / 150, 0.05, 0.5);
    ctx.fillStyle = G.timeId === "night" ? "#cfe4f4" : "#ffe9b8";
    ctx.fillRect(x, y, 16 + (i % 4) * 9, 2.4);
  }
  ctx.globalAlpha = 1;

  // God rays slanting into the depths.
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  for (let i = 0; i < 6; i++) {
    const x = 380 + i * 118 + Math.sin(G.t * 0.22 + i * 1.9) * 22;
    const rayGrad = ctx.createLinearGradient(x, VIEW.waterY, x + 90, VIEW.h);
    rayGrad.addColorStop(0, `rgba(255,240,200,${0.13 - i * 0.012})`);
    rayGrad.addColorStop(1, "rgba(255,240,200,0)");
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.waterY);
    ctx.lineTo(x + 42, VIEW.waterY);
    ctx.lineTo(x + 150, VIEW.h);
    ctx.lineTo(x + 40, VIEW.h);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // Caustic shimmer bands.
  ctx.strokeStyle = "rgba(200,240,255,0.10)";
  ctx.lineWidth = 2;
  for (let band = 0; band < 7; band++) {
    const y = VIEW.waterY + 44 + band * 52;
    ctx.beginPath();
    for (let x = 300; x <= 980; x += 26) {
      const yy = y + Math.sin(x * 0.02 + G.t * 1.3 + band * 2.1) * 5;
      if (x === 300) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  drawLakeFloor(ctx, G);
  drawWeedsAndRocks(ctx, G);

  // Surface line with moving wavelets.
  ctx.strokeStyle = "rgba(240,252,255,0.85)";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 0; x <= 1280; x += 14) {
    const y = VIEW.waterY + Math.sin(x * 0.045 + G.t * (2.2 + weather.ripple)) * (1.6 + weather.ripple * 1.8);
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  if (weather.id === "rain") drawRain(ctx, G);
  // Drifting motes / plankton sparkle.
  ctx.fillStyle = "rgba(230,250,255,0.5)";
  for (let i = 0; i < 42; i++) {
    const x = 330 + ((i * 167 + G.t * 9) % 630);
    const y = VIEW.waterY + 30 + ((i * 89) % 350) + Math.sin(G.t + i) * 5;
    ctx.globalAlpha = 0.16 + ((i * 13) % 10) / 34;
    ctx.beginPath(); ctx.arc(x, y, 1.7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function drawLakeFloor(ctx, G) {
  const grad = ctx.createLinearGradient(0, VIEW.h - 74, 0, VIEW.h);
  grad.addColorStop(0, "rgba(74,84,62,0)");
  grad.addColorStop(1, "rgba(46,54,40,0.92)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.h);
  for (let x = 0; x <= 1280; x += 40) {
    ctx.lineTo(x, VIEW.h - 40 - Math.abs(Math.sin(x * 0.006 + 4)) * 30);
  }
  ctx.lineTo(1280, VIEW.h);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 70; i++) {
    const x = (i * 181) % 1280;
    const y = VIEW.h - 12 - ((i * 53) % 40);
    ctx.fillStyle = i % 3 ? "rgba(150,152,128,0.5)" : "rgba(196,188,150,0.55)";
    ctx.beginPath();
    ctx.ellipse(x, y, 7 + (i % 5) * 3, 3.4 + (i % 3), 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
function drawWeedsAndRocks(ctx, G) {
  const spot = G.spotId;
  const weedCount = spot === "reeds" ? 30 : spot === "pier" ? 15 : 10;
  for (let i = 0; i < weedCount; i++) {
    const x = 340 + ((i * 149) % 610);
    const baseY = VIEW.h - 26 - ((i * 41) % 26);
    const h = 74 + ((i * 67) % 120);
    const sway = Math.sin(G.t * 1.1 + i * 1.7) * 13;
    ctx.strokeStyle = i % 2 ? "rgba(46,120,84,0.8)" : "rgba(64,146,96,0.75)";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + sway * 0.4, baseY - h * 0.55, x + sway, baseY - h);
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x + 7, baseY);
    ctx.quadraticCurveTo(x + 7 - sway * 0.3, baseY - h * 0.4, x + 12 - sway * 0.7, baseY - h * 0.72);
    ctx.stroke();
  }
  if (spot === "rocks" || spot === "deep") {
    for (let i = 0; i < 8; i++) {
      const x = 380 + i * 76 + ((i * 31) % 22);
      const y = VIEW.h - 44 - ((i * 47) % 54);
      const w = 54 + ((i * 29) % 46), h = 30 + ((i * 19) % 30);
      ctx.fillStyle = "rgba(84,98,112,0.92)";
      ctx.beginPath();
      ctx.moveTo(x - w / 2, y + h / 2);
      ctx.lineTo(x - w * 0.28, y - h / 2);
      ctx.lineTo(x + w * 0.22, y - h * 0.62);
      ctx.lineTo(x + w / 2, y + h / 2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(180,198,212,0.35)";
      ctx.beginPath();
      ctx.moveTo(x - w * 0.28, y - h / 2);
      ctx.lineTo(x + w * 0.22, y - h * 0.62);
      ctx.lineTo(x + w * 0.1, y - h * 0.1);
      ctx.lineTo(x - w * 0.16, y);
      ctx.closePath(); ctx.fill();
    }
  }
  if (spot === "reeds") {
    for (let i = 0; i < 26; i++) {
      const x = 330 + ((i * 97) % 630);
      const h = 92 + ((i * 53) % 96);
      const sway = Math.sin(G.t * 0.9 + i * 2.3) * 8;
      ctx.strokeStyle = "rgba(58,110,62,0.9)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, VIEW.waterY + 46);
      ctx.quadraticCurveTo(x + sway * 0.3, VIEW.waterY - h * 0.5, x + sway, VIEW.waterY - h);
      ctx.stroke();
      if (i % 3 === 0) {
        ctx.fillStyle = "#6b4a2a";
        ctx.beginPath();
        ctx.ellipse(x + sway, VIEW.waterY - h + 12, 4.6, 15, sway * 0.01, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}
function drawRain(ctx, G) {
  ctx.strokeStyle = "rgba(210,235,255,0.5)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 110; i++) {
    const x = ((i * 137 + G.t * 340) % 1340) - 30;
    const y = ((i * 211 + G.t * 620) % 720);
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y + 17);
  }
  ctx.stroke();
}
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp((n >> 16) + amt, 0, 255);
  const g = clamp(((n >> 8) & 255) + amt, 0, 255);
  const b = clamp((n & 255) + amt, 0, 255);
  return `rgb(${r},${g},${b})`;
}
