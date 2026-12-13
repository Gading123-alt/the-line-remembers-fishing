// Autopilot: a competent angler who plays the whole loop unaided — reads
// which lures the lake has burned, rotates to a fresh one, casts, waits for
// the true bite, and works the tension band. It proves the game is complete
// in a cold browser with no human click, and doubles as an attract mode.
import { clamp } from "./core/rng.js";
import { LURES } from "./data/lures.js";
import { fearOf } from "./sim/memory.js";
import { unsoldValue } from "./sim/day-log.js";

export function createAutopilot() {
  return { state: "think", t: 0, castsAtSpot: 0 };
}

export function updateAutopilot(G, dt, actions) {
  if (!G.autopilot) return;
  const ap = G.ap || (G.ap = createAutopilot());
  ap.t += dt;
  G.autoHold = false;

  if (G.phase === "idle") {
    if (ap.t < 0.55) return;
    ap.t = 0;
    // Sell and upgrade when it makes sense.
    if (unsoldValue(G) >= 60) { actions.sellAll(); return; }
    const affordable = LURES.find((l) => !G.ownedLures.has(l.id) && G.coins >= l.price);
    if (affordable && G.catches >= 2) { actions.buyLure(affordable.id); return; }
    // Pick the owned lure the fewest nearby fish remember, favouring loved ones.
    let bestLure = G.lureId, bestScore = -Infinity;
    for (const lure of LURES.filter((l) => G.ownedLures.has(l.id))) {
      let score = 0;
      for (const fish of G.fish) {
        score += 1 - fearOf(fish, lure.id) * 2.2;
      }
      if (lure.id === G.lureId) score -= 0.6; // rotate: variety beats habit
      if (score > bestScore) { bestScore = score; bestLure = lure.id; }
    }
    if (bestLure !== G.lureId) { actions.equipLure(bestLure); return; }
    // Occasionally move spot / time to show the lake's range.
    ap.castsAtSpot += 1;
    if (ap.castsAtSpot >= 4) {
      ap.castsAtSpot = 0;
      const spots = ["pier", "reeds", "rocks", "deep"];
      const next = spots[(spots.indexOf(G.spotId) + 1) % spots.length];
      actions.setSpot(next);
      return;
    }
    actions.primaryDown();
    ap.chargeFor = 0.62 + (G.castCount % 3) * 0.14;
    return;
  }
  if (G.phase === "charging") {
    G.autoHold = true;
    if (G.castPower >= (ap.chargeFor || 0.7)) actions.primaryUp();
    return;
  }
  if (G.phase === "bite-window") {
    // Human-fast, not frame-perfect.
    if (G.phaseT > 0.16) actions.primaryDown();
    return;
  }
  if (G.phase === "fight") {
    // Work the band: reel below 0.62, ease above it, never clamp a surge.
    const surge = G.fight ? G.fight.surge : 0;
    const target = 0.62 - surge * 0.16;
    G.autoHold = G.tension < target;
    return;
  }
  if (G.phase === "waiting" && G.waitT > 11) {
    actions.primaryDown(); // reel in, change something
    ap.t = 0;
  }
}
export { clamp };
