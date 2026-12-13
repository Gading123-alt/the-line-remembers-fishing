// The day log and the shop: what the day was worth, in writing. Every catch
// is counted, weighed, valued and entered; selling turns fish into the new
// lures you need when the lake has memorised the old ones.
import { speciesById } from "../data/species.js";
import { lureById, rodById, LURES, RODS } from "../data/lures.js";
import { rememberRelease, fearOf } from "./memory.js";
import { setMessage, setBanner } from "../core/state.js";
import { formatMoney, formatWeight } from "../core/rng.js";
import { CATCH_LINES, DAY_GOALS } from "../data/names.js";
import { sfx } from "../core/audio.js";

export function landCatch(G, fish) {
  const sp = speciesById(fish.speciesId);
  const remembered = fearOf(fish, G.lureId) > 0.08 || fish.scars > 0;
  G.catches += 1;
  G.dayValue += fish.value;
  G.bestWeight = Math.max(G.bestWeight, fish.weight);
  G.speciesCaught.add(fish.speciesId);
  if (remembered && fish.scars > 0) G.grudgeLanded += 1;
  const entry = {
    kind: "catch",
    fishName: fish.name,
    species: sp.name,
    weight: fish.weight,
    length: fish.length,
    value: fish.value,
    lure: lureById(G.lureId).name,
    remembered,
    sold: false,
    text: `${fish.name} — ${sp.name}, ${formatWeight(fish.weight)}, ${formatMoney(fish.value)} on the ${lureById(G.lureId).name}${remembered ? " (it remembered you!)" : ""}`,
  };
  G.log.unshift(entry);
  const line = CATCH_LINES[Math.floor(G.rng() * CATCH_LINES.length)];
  setBanner(G, `${fish.name} landed!`,
    `${sp.name} · ${formatWeight(fish.weight)} · worth ${formatMoney(fish.value)} · catch #${G.catches} · day worth ${formatMoney(G.dayValue)}`,
    "#ffe9a8");
  setMessage(G, `${line} Sell in the shop (B) to afford lures the lake hasn't memorised.`);
  // Released back with a gentler memory, so the lake stays personal.
  rememberRelease(G, fish, G.lureId);
  fish.mood = "fleeing"; fish.moodT = 1.6; fish.dir = 1;
  fish.x = 420; fish.homeX = 620;
  fish.hunger = 0.25;
  checkGoals(G);
  return entry;
}

export function checkGoals(G) {
  const progress = {
    catches: G.catches,
    value: G.dayValue,
    species: G.speciesCaught.size,
    grudge: G.grudgeLanded,
  };
  for (const goal of DAY_GOALS) {
    if (!G.goalsDone.has(goal.id) && progress[goal.kind] >= goal.target) {
      G.goalsDone.add(goal.id);
      G.coins += 25;
      G.log.unshift({ kind: "goal", text: `Goal complete: ${goal.label} (+$25)`, value: 0 });
      sfx.coin();
    }
  }
}

export function unsoldValue(G) {
  return G.log.filter((e) => e.kind === "catch" && !e.sold).reduce((s, e) => s + e.value, 0);
}
export function sellAll(G) {
  const value = unsoldValue(G);
  if (value <= 0) { setMessage(G, "Nothing to sell yet — the log book is empty."); sfx.denied(); return 0; }
  for (const e of G.log) if (e.kind === "catch") e.sold = true;
  G.coins += value;
  G.log.unshift({ kind: "sale", text: `Sold the day's catch for ${formatMoney(value)}.`, value: 0 });
  setMessage(G, `Sold for ${formatMoney(value)}. Coins: ${formatMoney(G.coins)}. Buy a lure the lake doesn't know yet.`);
  sfx.coin();
  return value;
}
export function buyLure(G, lureId) {
  const lure = LURES.find((l) => l.id === lureId);
  if (!lure || G.ownedLures.has(lureId)) return false;
  if (G.coins < lure.price) {
    setMessage(G, `The ${lure.name} costs ${formatMoney(lure.price)} — sell fish first (S in the shop).`);
    sfx.denied(); return false;
  }
  G.coins -= lure.price;
  G.ownedLures.add(lureId);
  G.lureId = lureId;
  setMessage(G, `Bought and tied on the ${lure.name}. No fish in this lake has seen it yet.`);
  sfx.buy();
  return true;
}
export function buyRod(G, rodId) {
  const rod = RODS.find((r) => r.id === rodId);
  if (!rod || G.ownedRods.has(rodId)) return false;
  if (G.coins < rod.price) {
    setMessage(G, `${rod.name} costs ${formatMoney(rod.price)} — the day isn't worth that yet.`);
    sfx.denied(); return false;
  }
  G.coins -= rod.price;
  G.ownedRods.add(rodId);
  G.rodId = rodId;
  setMessage(G, `${rod.name} in hand. ${rod.blurb}`);
  sfx.buy();
  return true;
}
export function equipLure(G, lureId) {
  if (!G.ownedLures.has(lureId)) {
    setMessage(G, `You don't own the ${lureById(lureId).name} yet — buy it in the shop (B).`);
    sfx.denied(); return false;
  }
  G.lureId = lureId;
  G.refusalShown = false;
  setMessage(G, `Tied on the ${lureById(lureId).name}. ${lureById(lureId).blurb}`);
  return true;
}
export function cycleLure(G, dir) {
  const owned = LURES.filter((l) => G.ownedLures.has(l.id));
  const i = owned.findIndex((l) => l.id === G.lureId);
  const next = owned[(i + dir + owned.length) % owned.length];
  if (next) equipLure(G, next.id);
}
export { rodById };
