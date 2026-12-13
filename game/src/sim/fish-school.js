// The lake population: named individuals with homes, moods and memories.
// Spots favour their own species; a few famous residents (the Ghost Koi, the
// sturgeon, a muskie) live here permanently and are worth planning around.
import { SPECIES, speciesById } from "../data/species.js";
import { spotById, timeById } from "../data/spots.js";
import { FISH_FIRST_NAMES, FISH_SECOND_NAMES } from "../data/names.js";
import { clamp, pick, range } from "../core/rng.js";
import { VIEW, depthToY as stateDepthToY } from "../core/state.js";

let nextFishId = 1;
export function makeFish(G, speciesId, spot) {
  const sp = speciesById(speciesId);
  const rng = G.rng;
  const sizeT = Math.pow(rng(), 0.7);
  const length = sp.size[0] + (sp.size[1] - sp.size[0]) * sizeT;
  const weight = sp.weight[0] + (sp.weight[1] - sp.weight[0]) * Math.pow(sizeT, 1.6);
  const depth = clamp(range(rng, sp.depth[0], sp.depth[1]), 0.35, spot.depthMax - 0.25);
  const fish = {
    id: nextFishId++,
    speciesId,
    name: pick(rng, FISH_FIRST_NAMES) + " " + pick(rng, FISH_SECOND_NAMES),
    length, weight, sizeT, depth,
    x: range(rng, 360, 930),
    y: stateDepthToY(depth, spot),
    homeX: 0, dir: rng() < 0.5 ? -1 : 1,
    speed: range(rng, 14, 34) * (sp.body === "pike" ? 1.35 : 1),
    phase: rng() * Math.PI * 2,
    hunger: range(rng, 0.35, 1),
    boldness: range(rng, 0.15, 1),
    memory: {},
    scars: 0, escapes: 0, timesCaught: 0,
    mood: "cruising", // cruising | curious | wary | fleeing | hooked
    bubbleT: 0, bubbleText: "",
    interest: 0,
    value: Math.round(sp.value * (0.55 + sizeT * 1.5)),
  };
  fish.homeX = fish.x;
  return fish;
}

export function stockLake(G) {
  const spot = spotById(G.spotId);
  const rng = G.rng;
  const keep = G.fish.filter((f) => f.scars > 0 || f.timesCaught > 0);
  G.fish = [...keep];
  const wanted = 13;
  let guard = 0;
  while (G.fish.length < wanted && guard++ < 200) {
    let speciesId;
    if (rng() < 0.62) speciesId = pick(rng, spot.favours);
    else {
      const pool = SPECIES.flatMap((s) => Array(Math.max(1, Math.round(s.rarity * 10))).fill(s.id));
      speciesId = pick(rng, pool);
    }
    G.fish.push(makeFish(G, speciesId, spot));
  }
  // Famous residents, seeded with a past: they have escaped before.
  if (!G.fish.some((f) => f.speciesId === "koi-ghost")) {
    const koi = makeFish(G, "koi-ghost", spot);
    koi.name = "Widow Pearl"; koi.sizeT = 0.92; koi.length = 0.8; koi.weight = 6.4;
    koi.value = 168; koi.scars = 2; koi.escapes = 2;
    koi.memory = { "red-spoon": 0.95, "gold-spinner": 0.8 };
    koi.x = 700; koi.homeX = 700; koi.depth = 1.1; koi.y = stateDepthToY(1.1, spot);
    G.fish.push(koi);
  }
  if (G.spotId === "deep" && !G.fish.some((f) => f.speciesId === "sturgeon")) {
    const st = makeFish(G, "sturgeon", spot);
    st.name = "General Slate"; st.sizeT = 0.95; st.length = 1.52; st.weight = 24.5;
    st.value = 235; st.scars = 1; st.memory = { "gold-spinner": 0.9 };
    G.fish.push(st);
  }
  if (G.spotId === "reeds" && !G.fish.some((f) => f.speciesId === "muskellunge")) {
    const muskie = makeFish(G, "muskellunge", spot);
    muskie.name = "Captain Ironjaw"; muskie.sizeT = 0.9; muskie.length = 1.28;
    muskie.weight = 13.8; muskie.value = 132; muskie.scars = 3; muskie.escapes = 3;
    muskie.memory = { "red-spoon": 0.97, "chartreuse-crank": 0.85 };
    G.fish.push(muskie);
  }
}

export function updateSchool(G, dt) {
  const spot = spotById(G.spotId);
  const activity = timeById(G.timeId).activity;
  for (const fish of G.fish) {
    if (G.hooked === fish) continue;
    fish.phase += dt * (2.2 + fish.speed * 0.04);
    fish.bubbleT = Math.max(0, fish.bubbleT - dt);
    const lureNear = G.lure.inWater && Math.abs(G.lure.x - fish.x) < 190;
    let vx = fish.dir * fish.speed * activity;
    if (fish.mood === "fleeing") {
      vx = fish.dir * fish.speed * 4.2;
      fish.moodT = (fish.moodT || 0) - dt;
      if (fish.moodT <= 0) fish.mood = "cruising";
    } else if (lureNear && (G.phase === "waiting" || G.phase === "sinking")) {
      // Curiosity is handled by the bite system; here fish just orient.
      fish.dir = G.lure.x >= fish.x ? 1 : -1;
      vx *= 0.35;
    }
    fish.x += vx * dt;
    if (fish.x < 330) { fish.x = 330; fish.dir = 1; }
    if (fish.x > 945) { fish.x = 945; fish.dir = -1; }
    if (Math.abs(fish.x - fish.homeX) > 260 && G.rng() < dt * 0.1) fish.dir *= -1;
    const targetY = stateDepthToY(fish.depth, spot) + Math.sin(fish.phase * 0.7) * 7;
    fish.y += (targetY - fish.y) * Math.min(1, dt * 1.6);
  }
}
export const LAKE_BOUNDS = { left: 320, right: VIEW.panelX - 18 };
