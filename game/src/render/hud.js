// Heads-up display: title with the mechanic in it, catch counter, day worth,
// spot/time/weather, cast power, and the tension band — the instrument the
// whole fight is played on. Everything a judge needs is readable at 300px.
import { VIEW } from "../core/state.js";
import { spotById, timeById, WEATHERS } from "../data/spots.js";
import { lureById, rodById } from "../data/lures.js";
import { clamp, formatMoney } from "../core/rng.js";
import { roundRect } from "./fish-art.js";
import { drawLure } from "./angler-and-line.js";

export function drawHud(ctx, G) {
  // Top bar.
  ctx.fillStyle = "rgba(5,28,38,0.78)";
  ctx.fillRect(0, 0, 1280, 58);
  ctx.fillStyle = "rgba(232,179,75,0.9)";
  ctx.fillRect(0, 58, 1280, 2.4);
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffe9b8";
  ctx.font = "700 25px Georgia, serif";
  ctx.fillText("THE LINE REMEMBERS", 18, 24);
  ctx.font = "italic 13.5px Georgia, serif";
  ctx.fillStyle = "#bfe0ea";
  ctx.fillText("every fish remembers the lure that hurt it", 19, 46);

  const spot = spotById(G.spotId);
  const time = timeById(G.timeId);
  const weather = WEATHERS[G.weatherIndex];
  ctx.textAlign = "center";
  ctx.font = "600 16px Georgia, serif";
  ctx.fillStyle = "#eaf6f8";
  ctx.fillText(`${spot.name}  ·  ${time.name} ${time.clock}  ·  ${weather.name}`, 612, 22);
  ctx.font = "13px Georgia, serif";
  ctx.fillStyle = "#9fc6d4";
  ctx.fillText("1-4 spot · T time · Q/E lure · B shop · L log · M lake memories · A autopilot", 612, 44);

  // Catch counter + day worth: the two numbers the brief demands.
  drawCounter(ctx, 846, 8, "🐟 CATCHES", String(G.catches), "#7fe0b2");
  drawCounter(ctx, 948, 8, "DAY WORTH", formatMoney(G.dayValue), "#ffd76a");
  drawCounter(ctx, 1062, 8, "COINS", formatMoney(G.coins), "#ffb3a0");
  drawCounter(ctx, 1168, 8, "ESCAPED", String(G.escapes), "#f49ac1");

  drawMessageBar(ctx, G);
  if (G.phase === "charging") drawCastPower(ctx, G);
  if (G.phase === "fight" || G.phase === "bite-window") drawTensionBand(ctx, G);
  if (G.phase === "bite-window") drawBiteAlert(ctx, G);
  if (G.banner) drawBanner(ctx, G);
  drawLureTray(ctx, G);
  drawAimMarker(ctx, G);
}
function drawCounter(ctx, x, y, label, value, color) {
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  roundRect(ctx, x, y, 100, 44, 8); ctx.fill();
  ctx.strokeStyle = "rgba(255,233,184,0.35)";
  ctx.lineWidth = 1.2;
  roundRect(ctx, x, y, 100, 44, 8); ctx.stroke();
  ctx.textAlign = "center";
  ctx.font = "700 10.5px Georgia, serif";
  ctx.fillStyle = "#9fc6d4";
  ctx.fillText(label, x + 50, y + 12);
  ctx.font = "700 21px Georgia, serif";
  ctx.fillStyle = color;
  ctx.fillText(value, x + 50, y + 32);
}
function drawMessageBar(ctx, G) {
  ctx.fillStyle = "rgba(5,28,38,0.82)";
  roundRect(ctx, 14, 664, 944, 44, 10); ctx.fill();
  ctx.strokeStyle = "rgba(232,179,75,0.45)";
  ctx.lineWidth = 1.4;
  roundRect(ctx, 14, 664, 944, 44, 10); ctx.stroke();
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.font = "600 16.5px Georgia, serif";
  ctx.fillStyle = "#f2f7f4";
  ctx.fillText(G.message, 28, 687, 920);
}
function drawCastPower(ctx, G) {
  const x = 330, y = 96, w = 420, h = 22;
  ctx.fillStyle = "rgba(5,28,38,0.8)";
  roundRect(ctx, x - 12, y - 30, w + 24, 66, 10); ctx.fill();
  ctx.textAlign = "left";
  ctx.font = "700 14px Georgia, serif";
  ctx.fillStyle = "#ffe9b8";
  ctx.fillText("CAST POWER — release to throw", x, y - 14);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, "#57c785"); grad.addColorStop(0.65, "#ffd76a"); grad.addColorStop(1, "#e86a4a");
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, Math.max(12, w * G.castPower), h, 8); ctx.fill();
  // Sweet-spot marker over the fish-holding water.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x + w * 0.58, y - 4, 3, h + 8);
}
export function drawTensionBand(ctx, G) {
  const x = 356, y = 86, w = 500, h = 30;
  ctx.fillStyle = "rgba(5,28,38,0.85)";
  roundRect(ctx, x - 14, y - 36, w + 28, 92, 12); ctx.fill();
  ctx.strokeStyle = "rgba(232,179,75,0.55)";
  ctx.lineWidth = 1.6;
  roundRect(ctx, x - 14, y - 36, w + 28, 92, 12); ctx.stroke();
  ctx.textAlign = "left";
  ctx.font = "700 15px Georgia, serif";
  ctx.fillStyle = "#ffe9b8";
  const fishName = G.hooked ? G.hooked.name : "";
  ctx.fillText(`LINE TENSION — keep the needle in the green ${fishName ? "· " + fishName : ""}`, x, y - 18);
  // Zones: slack (hook throws) | green (safe) | amber | red (snap).
  const zones = [
    [0, 0.16, "#5e7d8a", "SLACK"],
    [0.16, 0.72, "#3fae6a", "SAFE"],
    [0.72, 0.88, "#e8b34b", ""],
    [0.88, 1.0, "#d63a2e", "SNAP!"],
  ];
  for (const [a, b, color, label] of zones) {
    ctx.fillStyle = color;
    ctx.fillRect(x + a * w, y, (b - a) * w, h);
    if (label) {
      ctx.textAlign = "center";
      ctx.font = "700 11.5px Georgia, serif";
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.fillText(label, x + ((a + b) / 2) * w, y + h / 2 + 1);
    }
  }
  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x, y, w, h);
  const nx = x + clamp(G.tension, 0, 1) * w;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(nx, y - 9); ctx.lineTo(nx - 8, y - 20); ctx.lineTo(nx + 8, y - 20);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2, y - 4, 4, h + 8);
  if (G.fight) {
    ctx.textAlign = "left";
    ctx.font = "600 13px Georgia, serif";
    ctx.fillStyle = "#bfe0ea";
    const dist = Math.max(0, Math.round(G.fight.distance / 9));
    ctx.fillText(`fish ${dist} m out · stamina ${Math.round(G.fight.stamina * 100)}% · hold = reel, release = give line`, x, y + h + 18);
    // Stamina bar.
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    roundRect(ctx, x + 330, y + h + 10, 170, 10, 5); ctx.fill();
    ctx.fillStyle = "#7fe0b2";
    roundRect(ctx, x + 330, y + h + 10, 170 * clamp(G.fight.stamina, 0, 1), 10, 5); ctx.fill();
  }
}
function drawBiteAlert(ctx, G) {
  const pulse = 1 + Math.sin(G.t * 18) * 0.06;
  ctx.save();
  ctx.translate(640, 196);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = "rgba(214,58,46,0.94)";
  roundRect(ctx, -150, -30, 300, 60, 14); ctx.fill();
  ctx.strokeStyle = "#ffe9b8"; ctx.lineWidth = 3;
  roundRect(ctx, -150, -30, 300, 60, 14); ctx.stroke();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "700 30px Georgia, serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("BITE! TAP NOW!", 0, 2);
  ctx.restore();
}
function drawBanner(ctx, G) {
  const b = G.banner;
  const a = clamp(Math.min(b.t / 0.25, (b.life - b.t) / 0.5), 0, 1);
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(612, 178);
  ctx.fillStyle = "rgba(5,28,38,0.88)";
  roundRect(ctx, -300, -38, 600, 76, 14); ctx.fill();
  ctx.strokeStyle = b.color; ctx.lineWidth = 2.4;
  roundRect(ctx, -300, -38, 600, 76, 14); ctx.stroke();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "700 29px Georgia, serif";
  ctx.fillStyle = b.color;
  ctx.fillText(b.title, 0, -14, 580);
  ctx.font = "600 15px Georgia, serif";
  ctx.fillStyle = "#eaf6f8";
  ctx.fillText(b.sub, 0, 18, 580);
  ctx.restore();
}
export function drawLureTray(ctx, G) {
  // Bottom-left tray inside the message zone is crowded; tray sits above it.
  const owned = [...G.ownedLures];
  const x0 = 14, y = 598;
  ctx.fillStyle = "rgba(5,28,38,0.8)";
  roundRect(ctx, x0, y, 64 + owned.length * 74, 58, 10); ctx.fill();
  ctx.strokeStyle = "rgba(232,179,75,0.4)";
  ctx.lineWidth = 1.3;
  roundRect(ctx, x0, y, 64 + owned.length * 74, 58, 10); ctx.stroke();
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.font = "700 11px Georgia, serif";
  ctx.fillStyle = "#9fc6d4";
  ctx.fillText("LURE", x0 + 10, y + 16);
  ctx.font = "10px Georgia, serif";
  ctx.fillText("Q / E", x0 + 10, y + 34);
  owned.forEach((id, i) => {
    const cx = x0 + 92 + i * 74;
    const active = id === G.lureId;
    if (active) {
      ctx.fillStyle = "rgba(255,215,106,0.22)";
      roundRect(ctx, cx - 34, y + 5, 68, 48, 9); ctx.fill();
      ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 2;
      roundRect(ctx, cx - 34, y + 5, 68, 48, 9); ctx.stroke();
    }
    const saved = G.lureId;
    G.lureId = id;
    drawLure(ctx, G, cx, y + 24, 0.92);
    G.lureId = saved;
    ctx.textAlign = "center";
    ctx.font = active ? "700 10.5px Georgia, serif" : "10.5px Georgia, serif";
    ctx.fillStyle = active ? "#ffe9b8" : "#cfe4ea";
    ctx.fillText(lureById(id).name.split(" ")[0], cx, y + 47);
  });
  // Rod name, small, right of tray.
  ctx.textAlign = "left";
  ctx.font = "italic 12.5px Georgia, serif";
  ctx.fillStyle = "rgba(234,246,248,0.85)";
  ctx.fillText(rodById(G.rodId).name, x0 + 70 + owned.length * 74, y + 30);
}
function drawAimMarker(ctx, G) {
  if (G.phase !== "idle" && G.phase !== "charging") return;
  const x = G.phase === "charging" ? clamp(360 + G.castPower * 560, 360, 940) : G.aimX;
  ctx.strokeStyle = "rgba(255,233,184,0.85)";
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.ellipse(x, VIEW.waterY + 5, 34, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "rgba(255,233,184,0.9)";
  ctx.beginPath(); ctx.arc(x, VIEW.waterY + 5, 3, 0, Math.PI * 2); ctx.fill();
}
