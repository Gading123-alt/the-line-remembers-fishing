// Cast, sink, wait, bite. The bite is a reading game, not a mash: fish
// inspect the lure, the ones who remember it refuse in plain sight, nibbles
// are liars, and the true bite is one committed pull you must answer fast.
import { clamp, range } from "../core/rng.js";
import { VIEW, setMessage, depthToY } from "../core/state.js";
import { lureById, rodById } from "../data/lures.js";
import { speciesById } from "../data/species.js";
import { spotById, timeById, WEATHERS } from "../data/spots.js";
import { fearOf, strikeAppetite, fadeMemories, memoryLine } from "./memory.js";
import { sfx } from "../core/audio.js";
import { splashParticles, addRipple } from "../render/particles.js";

export function beginCharge(G) {
  if (G.phase !== "idle") return;
  G.phase = "charging"; G.phaseT = 0; G.castPower = 0;
  setMessage(G, "Charging… release to cast toward the marker. Aim with the mouse.");
}
export function releaseCast(G) {
  if (G.phase !== "charging") return;
  const rod = rodById(G.rodId);
  const power = clamp(G.castPower, 0.12, 1);
  const targetX = clamp(360 + power * 560 * rod.cast, 360, 940);
  G.castTargetX = targetX;
  G.lure.x = VIEW.rodTipX; G.lure.y = VIEW.rodTipY;
  const flight = 0.85;
  G.lure.vx = (targetX - VIEW.rodTipX) / flight;
  G.lure.vy = (VIEW.waterY - VIEW.rodTipY) / flight - 0.5 * 620 * flight;
  G.lure.inWater = false; G.lure.depth = 0;
  G.phase = "cast-flight"; G.phaseT = 0;
  G.castCount += 1;
  fadeMemories(G);
  sfx.cast();
  setMessage(G, `Cast away — ${lureById(G.lureId).name} flying. Watch who comes to look.`);
}
export function updateCast(G, dt) {
  if (G.phase === "charging") {
    G.castPower = clamp(G.castPower + dt * 0.85, 0, 1);
    if (G.castPower >= 1) releaseCast(G);
    return;
  }
  if (G.phase === "cast-flight") {
    G.lure.vy += 620 * dt;
    G.lure.x += G.lure.vx * dt;
    G.lure.y += G.lure.vy * dt;
    if (G.lure.y >= VIEW.waterY + 4 && G.lure.vy > 0) {
      G.lure.y = VIEW.waterY + 6;
      G.lure.inWater = true;
      G.phase = "sinking"; G.phaseT = 0;
      G.waitT = 0; G.nibbleT = range(G.rng, 0.7, 1.6);
      splashParticles(G, G.lure.x, VIEW.waterY, 26, 0.8);
      addRipple(G, G.lure.x, VIEW.waterY + 4, 1);
      sfx.plop();
      setMessage(G, "Splashdown. Let it sink to their depth — then read the water.");
    }
    return;
  }
  if (G.phase === "sinking" || G.phase === "waiting") updateWaiting(G, dt);
}

function updateWaiting(G, dt) {
  const lure = lureById(G.lureId);
  const spot = spotById(G.spotId);
  const maxDepth = Math.min(spot.depthMax - 0.3, 0.4 + lure.sink * 4.6);
  G.lure.depth = clamp(G.lure.depth + lure.sink * dt * 0.85, 0, maxDepth);
  G.lure.y = depthToY(G.lure.depth, spot) + Math.sin(G.t * 2.4) * 3;
  G.lure.x += Math.sin(G.t * 0.9) * 4 * dt;
  if (G.phase === "sinking" && G.lure.depth >= maxDepth - 0.02) G.phase = "waiting";
  G.waitT = (G.waitT || 0) + dt;

  // Inspectors: nearby fish decide based on appetite AND memory.
  const weather = WEATHERS[G.weatherIndex];
  const activity = timeById(G.timeId).activity * weather.bite;
  let best = null, bestScore = 0;
  for (const fish of G.fish) {
    const dx = Math.abs(fish.x - G.lure.x);
    const dy = Math.abs(fish.y - G.lure.y);
    if (dx > 230 || dy > 150) { fish.interest = Math.max(0, fish.interest - dt); continue; }
    const sp = speciesById(fish.speciesId);
    const fear = fearOf(fish, G.lureId);
    if (fear > 0.72) {
      // Recognition: it comes close, reads the lure, and refuses — visibly.
      if (dx < 120 && fish.bubbleT <= 0) {
        fish.bubbleText = "✕ " + lure.name + " — I remember.";
        fish.bubbleT = 2.4;
        fish.mood = "wary";
        if (!G.refusalShown) {
          G.refusalShown = true;
          setMessage(G, `${memoryLine(fish, G.lureId)}. Switch lures (Q/E) — that one is burned for ${fish.name}.`);
          sfx.memory();
        }
      }
      fish.interest = 0;
      continue;
    }
    const appetite = strikeAppetite(G, fish, G.lureId, sp) * activity;
    const closeness = 1 - dx / 230;
    fish.interest = clamp(fish.interest + dt * appetite * closeness * 0.55, 0, 1);
    // Draw the inspector toward the lure so the player can read intent.
    fish.x += clamp(G.lure.x - fish.x, -1, 1) * dt * 26 * appetite;
    fish.dir = G.lure.x >= fish.x ? 1 : -1;
    const score = fish.interest * appetite;
    if (score > bestScore) { bestScore = score; best = fish; }
  }

  // Nibbles: small liars. Tapping now spooks the water.
  G.nibbleT -= dt;
  if (G.nibbleT <= 0 && G.phase === "waiting") {
    G.nibbleT = range(G.rng, 1.1, 2.6);
    if (best && bestScore > 0.12) {
      addRipple(G, G.lure.x, VIEW.waterY + 3, 0.45);
      G.nibbleFlash = 0.35;
      sfx.nibble();
      setMessage(G, "Nibble… not yet. Wait for the committed pull — the bobber will dive.");
    }
  }
  G.nibbleFlash = Math.max(0, (G.nibbleFlash || 0) - dt);

  if (best && best.interest >= 1 && G.waitT > 0.9) {
    G.biteFish = best;
    G.phase = "bite-window";
    G.phaseT = 0;
    G.biteTimer = clamp(0.95 - speciesById(best.speciesId).strength * 0.28, 0.5, 0.95);
    splashParticles(G, G.lure.x, VIEW.waterY, 16, 0.6);
    addRipple(G, G.lure.x, VIEW.waterY + 3, 0.9);
    G.flash = Math.max(G.flash, 0.25);
    sfx.bite();
    setMessage(G, "BITE! Tap SPACE / click NOW to set the hook!");
  }
  if (G.waitT > 16) {
    setMessage(G, "Nothing wants this lure here. Reel in (tap) and change lure, spot or time.");
  }
}
export function reelInEmpty(G) {
  G.phase = "idle"; G.phaseT = 0;
  G.lure.inWater = false;
  G.lure.x = VIEW.rodTipX; G.lure.y = VIEW.rodTipY;
  for (const f of G.fish) f.interest = 0;
  setMessage(G, "Reeled in. A different lure is a different story to a fish that remembers.");
}
