// THE MECHANIC: fish remember. Every individual keeps a fear map keyed by
// lure id. Escape a hook and that lure is burned for that fish — it will
// inspect it, recognise it, and refuse, with a memory bubble over its head.
// Land it and release it, and it remembers more gently. Fear fades slowly
// over casts, never all at once, so rotating lures is the whole strategy.
import { clamp } from "../core/rng.js";
import { lureById } from "../data/lures.js";
import { MEMORY_LINES } from "../data/names.js";

export function fearOf(fish, lureId) {
  return fish.memory[lureId] || 0;
}
export function rememberEscape(G, fish, lureId) {
  fish.memory[lureId] = clamp(fearOf(fish, lureId) + 0.92, 0, 1);
  fish.scars += 1;
  fish.escapes += 1;
  fish.lastHurtBy = lureId;
  fish.mood = "wary";
  G.memoryEvents += 1;
  return memoryLine(fish, lureId);
}
export function rememberRelease(G, fish, lureId) {
  fish.memory[lureId] = clamp(fearOf(fish, lureId) + 0.45, 0, 1);
  fish.timesCaught += 1;
  fish.lastHurtBy = lureId;
  G.memoryEvents += 1;
}
export function memoryLine(fish, lureId) {
  const template = MEMORY_LINES[Math.abs(fish.id * 7 + fish.scars) % MEMORY_LINES.length];
  return `${fish.name} ${template.replace("{lure}", lureById(lureId).name)}`;
}
// How willing is this fish to strike this lure right now? 0 = never again.
export function strikeAppetite(G, fish, lureId, species) {
  const fear = fearOf(fish, lureId);
  if (fear > 0.72) return 0; // recognised. Refused. No roll saves you.
  const loves = species.loves.includes(lureId) ? 1.0 : 0.42;
  const hunger = 0.55 + fish.hunger * 0.7;
  const boldness = 0.6 + fish.boldness * 0.8;
  return clamp(loves * hunger * boldness * (1 - fear * 1.15), 0, 1.4);
}
export function fadeMemories(G) {
  // One cast of forgetting: fear ebbs by a little each time the line goes out.
  for (const fish of G.fish) {
    for (const key of Object.keys(fish.memory)) {
      fish.memory[key] = Math.max(0, fish.memory[key] - 0.045);
      if (fish.memory[key] <= 0.01) delete fish.memory[key];
    }
    fish.hunger = clamp(fish.hunger + 0.03, 0, 1);
  }
}
export function rememberedLures(fish) {
  return Object.entries(fish.memory)
    .filter(([, v]) => v > 0.08)
    .sort((a, b) => b[1] - a[1])
    .map(([id, v]) => ({ lure: lureById(id), fear: v }));
}
export function lakeMemorySummary(G) {
  const wary = G.fish.filter((f) => Object.keys(f.memory).length > 0);
  const burned = new Set();
  for (const f of wary) for (const id of Object.keys(f.memory)) burned.add(id);
  return { waryCount: wary.length, burnedLures: [...burned].map(lureById) };
}
