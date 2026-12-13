// Right panel: Day Log / Shop / Lake Memories. The log proves what the day
// was worth; the shop sells the lures the lake hasn't memorised yet; the
// memories tab lists every named fish and exactly which lure it refuses.
import { VIEW } from "../core/state.js";
import { LURES, RODS } from "../data/lures.js";
import { speciesById } from "../data/species.js";
import { DAY_GOALS } from "../data/names.js";
import { rememberedLures, lakeMemorySummary } from "../sim/memory.js";
import { unsoldValue } from "../sim/day-log.js";
import { clamp, formatMoney, formatWeight } from "../core/rng.js";
import { roundRect } from "./fish-art.js";
import { drawLure } from "./angler-and-line.js";

export const PANEL = { x: VIEW.panelX, y: 66, w: 296, h: 642 };
const TABS = [
  { id: "log", label: "DAY LOG" },
  { id: "shop", label: "SHOP" },
  { id: "lake", label: "MEMORIES" },
];

export function drawPanel(ctx, G) {
  const { x, y, w, h } = PANEL;
  ctx.fillStyle = "rgba(7,32,44,0.92)";
  roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = "rgba(232,179,75,0.55)";
  ctx.lineWidth = 1.8;
  roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  // Tabs.
  TABS.forEach((tab, i) => {
    const tx = x + 10 + i * 93;
    const active = G.panel === tab.id;
    ctx.fillStyle = active ? "#e8b34b" : "rgba(255,255,255,0.09)";
    roundRect(ctx, tx, y + 10, 88, 32, 8); ctx.fill();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "700 13px Georgia, serif";
    ctx.fillStyle = active ? "#2a1e0c" : "#cfe4ea";
    ctx.fillText(tab.label, tx + 44, y + 27);
  });
  if (G.panel === "log") drawLog(ctx, G);
  else if (G.panel === "shop") drawShop(ctx, G);
  else drawMemories(ctx, G);
}

function drawLog(ctx, G) {
  const { x, y, w } = PANEL;
  let cy = y + 58;
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.font = "700 17px Georgia, serif";
  ctx.fillStyle = "#ffe9b8";
  ctx.fillText("What the day was worth", x + 16, cy); cy += 24;
  ctx.font = "600 14px Georgia, serif";
  ctx.fillStyle = "#eaf6f8";
  ctx.fillText(`Catches ${G.catches} · Escaped ${G.escapes} · Best ${formatWeight(G.bestWeight || 0)}`, x + 16, cy); cy += 21;
  ctx.fillStyle = "#ffd76a";
  ctx.font = "700 16px Georgia, serif";
  ctx.fillText(`Day worth ${formatMoney(G.dayValue)} · unsold ${formatMoney(unsoldValue(G))}`, x + 16, cy); cy += 28;
  // Goals.
  ctx.font = "700 12.5px Georgia, serif";
  ctx.fillStyle = "#9fc6d4";
  ctx.fillText("TODAY'S GOALS", x + 16, cy); cy += 19;
  const progress = { catches: G.catches, value: G.dayValue, species: G.speciesCaught.size, grudge: G.grudgeLanded };
  for (const goal of DAY_GOALS) {
    const done = G.goalsDone.has(goal.id);
    ctx.font = "13px Georgia, serif";
    ctx.fillStyle = done ? "#7fe0b2" : "#cfe4ea";
    ctx.fillText(`${done ? "✓" : "○"} ${goal.label}`, x + 16, cy, 210);
    ctx.textAlign = "right";
    ctx.fillText(`${Math.min(progress[goal.kind], goal.target)}/${goal.target}`, x + w - 16, cy);
    ctx.textAlign = "left";
    cy += 19;
  }
  cy += 8;
  ctx.strokeStyle = "rgba(232,179,75,0.35)";
  ctx.beginPath(); ctx.moveTo(x + 14, cy); ctx.lineTo(x + w - 14, cy); ctx.stroke();
  cy += 16;
  ctx.font = "700 12.5px Georgia, serif";
  ctx.fillStyle = "#9fc6d4";
  ctx.fillText("LOG BOOK — newest first", x + 16, cy); cy += 20;
  if (G.log.length === 0) {
    ctx.font = "italic 13.5px Georgia, serif";
    ctx.fillStyle = "#cfe4ea";
    wrapText(ctx, "No entries yet. Cast, hook, land — and mind which lure you burn on a fish that escapes.", x + 16, cy, w - 32, 19);
    return;
  }
  for (const entry of G.log.slice(0, 9)) {
    const icon = entry.kind === "catch" ? "🐟" : entry.kind === "escape" ? "✕" : entry.kind === "goal" ? "★" : "$";
    ctx.font = "13px Georgia, serif";
    ctx.fillStyle = entry.kind === "escape" ? "#ffb3a0" : entry.kind === "catch" ? "#eaf6f8" : "#ffd76a";
    const lines = wrapText(ctx, `${icon} ${entry.text}`, x + 16, cy, w - 32, 17.5, true);
    cy += lines * 17.5 + 7;
    if (cy > PANEL.y + PANEL.h - 30) break;
  }
}

function drawShop(ctx, G) {
  const { x, y, w } = PANEL;
  let cy = y + 58;
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.font = "700 17px Georgia, serif";
  ctx.fillStyle = "#ffe9b8";
  ctx.fillText("Tackle shop", x + 16, cy);
  ctx.textAlign = "right";
  ctx.fillStyle = "#ffd76a";
  ctx.fillText(formatMoney(G.coins), x + w - 16, cy);
  ctx.textAlign = "left";
  cy += 23;
  ctx.font = "italic 12.5px Georgia, serif";
  ctx.fillStyle = "#cfe4ea";
  cy += wrapText(ctx, "New lures work because no fish has met them. Sell the catch (S), then buy what the lake doesn't know.", x + 16, cy, w - 32, 16.5) * 16.5 + 6;
  // Sell button.
  const unsold = unsoldValue(G);
  ctx.fillStyle = unsold > 0 ? "#3fae6a" : "rgba(255,255,255,0.12)";
  roundRect(ctx, x + 14, cy, w - 28, 34, 9); ctx.fill();
  ctx.textAlign = "center";
  ctx.font = "700 14.5px Georgia, serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(unsold > 0 ? `SELL CATCH — ${formatMoney(unsold)}  (S)` : "SELL CATCH — nothing yet", x + w / 2, cy + 18);
  ctx.textAlign = "left";
  cy += 46;
  ctx.font = "700 12.5px Georgia, serif";
  ctx.fillStyle = "#9fc6d4";
  ctx.fillText("LURES — click to buy / tie on", x + 16, cy); cy += 8;
  for (const lure of LURES) {
    cy += 31;
    const owned = G.ownedLures.has(lure.id);
    const active = G.lureId === lure.id;
    ctx.fillStyle = active ? "rgba(255,215,106,0.18)" : "rgba(255,255,255,0.05)";
    roundRect(ctx, x + 12, cy - 15, w - 24, 30, 8); ctx.fill();
    if (active) { ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 1.6; roundRect(ctx, x + 12, cy - 15, w - 24, 30, 8); ctx.stroke(); }
    const saved = G.lureId; G.lureId = lure.id;
    drawLure(ctx, G, x + 38, cy, 0.8);
    G.lureId = saved;
    ctx.font = "600 13.5px Georgia, serif";
    ctx.fillStyle = "#eaf6f8";
    ctx.fillText(lure.name, x + 66, cy);
    ctx.textAlign = "right";
    ctx.font = "700 13px Georgia, serif";
    ctx.fillStyle = owned ? "#7fe0b2" : G.coins >= lure.price ? "#ffd76a" : "#8aa6b2";
    ctx.fillText(active ? "TIED ON" : owned ? "owned" : formatMoney(lure.price), x + w - 20, cy);
    ctx.textAlign = "left";
  }
  cy += 26;
  ctx.font = "700 12.5px Georgia, serif";
  ctx.fillStyle = "#9fc6d4";
  ctx.fillText("RODS", x + 16, cy); cy += 6;
  for (const rod of RODS) {
    cy += 27;
    const owned = G.ownedRods.has(rod.id);
    const active = G.rodId === rod.id;
    ctx.font = "600 13px Georgia, serif";
    ctx.fillStyle = active ? "#ffe9b8" : "#eaf6f8";
    ctx.fillText(`${active ? "▸ " : ""}${rod.name}`, x + 16, cy);
    ctx.textAlign = "right";
    ctx.fillStyle = owned ? "#7fe0b2" : G.coins >= rod.price ? "#ffd76a" : "#8aa6b2";
    ctx.fillText(owned ? (active ? "in hand" : "owned") : formatMoney(rod.price), x + w - 20, cy);
    ctx.textAlign = "left";
  }
}

function drawMemories(ctx, G) {
  const { x, y, w } = PANEL;
  let cy = y + 58;
  const summary = lakeMemorySummary(G);
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.font = "700 17px Georgia, serif";
  ctx.fillStyle = "#ffe9b8";
  ctx.fillText("The lake remembers", x + 16, cy); cy += 24;
  ctx.font = "italic 12.5px Georgia, serif";
  ctx.fillStyle = "#cfe4ea";
  cy += wrapText(ctx,
    summary.waryCount === 0
      ? "No fish here has escaped you yet. The first one that does will refuse that lure by name."
      : `${summary.waryCount} fish carry a memory of you. Burned lures: ${summary.burnedLures.map((l) => l.name).join(", ") || "none"}. Fear fades a little with every cast.`,
    x + 16, cy, w - 32, 16.5) * 16.5 + 8;
  const wary = G.fish
    .filter((f) => Object.keys(f.memory).length > 0 || f.scars > 0)
    .sort((a, b) => b.scars - a.scars || b.value - a.value)
    .slice(0, 8);
  if (wary.length === 0) {
    ctx.font = "13.5px Georgia, serif";
    ctx.fillStyle = "#eaf6f8";
    wrapText(ctx, "Famous residents already know some lures: Widow Pearl the Ghost Koi refuses the Red Spoon and Gold Spinner.", x + 16, cy, w - 32, 18);
    return;
  }
  for (const fish of wary) {
    const sp = speciesById(fish.speciesId);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    roundRect(ctx, x + 12, cy - 6, w - 24, 52, 9); ctx.fill();
    ctx.font = "700 13.5px Georgia, serif";
    ctx.fillStyle = "#ffe9b8";
    ctx.fillText(`${fish.name}`, x + 20, cy + 8, 170);
    ctx.textAlign = "right";
    ctx.font = "12px Georgia, serif";
    ctx.fillStyle = "#ffb3a0";
    ctx.fillText(fish.scars ? "✕".repeat(Math.min(5, fish.scars)) + ` scar${fish.scars > 1 ? "s" : ""}` : "", x + w - 20, cy + 8);
    ctx.textAlign = "left";
    ctx.font = "12px Georgia, serif";
    ctx.fillStyle = "#cfe4ea";
    ctx.fillText(`${sp.name} · ${formatWeight(fish.weight)} · worth ${formatMoney(fish.value)}`, x + 20, cy + 26);
    const mems = rememberedLures(fish);
    ctx.fillStyle = "#f49ac1";
    ctx.fillText(mems.length ? "refuses: " + mems.map((m) => `${m.lure.name} ${Math.round(m.fear * 100)}%`).join(" · ") : "memory fading…", x + 20, cy + 41, w - 40);
    cy += 60;
    if (cy > PANEL.y + PANEL.h - 56) break;
  }
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight, draw = true) {
  const words = String(text).split(/\s+/);
  let line = "", lines = 0;
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      if (draw) ctx.fillText(line, x, y + lines * lineHeight);
      lines += 1; line = word;
    } else line = test;
  }
  if (line) { if (draw) ctx.fillText(line, x, y + lines * lineHeight); lines += 1; }
  return lines;
}

// Click routing for panel tabs, shop rows and the sell button.
export function panelClick(G, mx, my, actions) {
  const { x, y, w } = PANEL;
  if (mx < x || mx > x + w || my < y || my > y + PANEL.h) return false;
  TABS.forEach((tab, i) => {
    const tx = x + 10 + i * 93;
    if (mx >= tx && mx <= tx + 88 && my >= y + 10 && my <= y + 42) actions.setPanel(tab.id);
  });
  if (G.panel === "shop") {
    // Rows are laid out exactly as drawShop paints them.
    let cy = y + 58 + 23;
    cy += 2 * 16.5 + 6;
    if (my >= cy && my <= cy + 34) { actions.sellAll(); return true; }
    cy += 46 + 8;
    for (const lure of LURES) {
      cy += 31;
      if (my >= cy - 15 && my <= cy + 15) {
        if (G.ownedLures.has(lure.id)) actions.equipLure(lure.id);
        else actions.buyLure(lure.id);
        return true;
      }
    }
    cy += 26 + 6;
    for (const rod of RODS) {
      cy += 27;
      if (my >= cy - 13 && my <= cy + 13) {
        if (G.ownedRods.has(rod.id)) actions.equipRod(rod.id);
        else actions.buyRod(rod.id);
        return true;
      }
    }
  }
  return true;
}
export { clamp };
