// The fight: keep the line's tension inside the green band. Hold to reel and
// tension climbs; release and the fish takes line but recovers. Too tight
// for too long and it snaps — and that fish remembers your lure forever.
// Each species fights its own way: leaps, dives, head-shakes, long runs,
// or sulking dead weight on the bottom.
import { clamp, range } from "../core/rng.js";
import { VIEW, setMessage, setBanner, depthToY } from "../core/state.js";
import { speciesById } from "../data/species.js";
import { lureById, rodById } from "../data/lures.js";
import { spotById } from "../data/spots.js";
import { rememberEscape, memoryLine, fearOf } from "./memory.js";
import { landCatch } from "./day-log.js";
import { sfx } from "../core/audio.js";
import { splashParticles, addRipple, burstStars } from "../render/particles.js";
import { ESCAPE_LINES } from "../data/names.js";

export function setHook(G) {
  const fish = G.biteFish;
  if (!fish) return;
  G.hooked = fish;
  fish.mood = "hooked";
  const sp = speciesById(fish.speciesId);
  G.fight = {
    stamina: 1,
    distance: clamp(Math.abs(fish.x - VIEW.pierX), 180, 720),
    surgeT: range(G.rng, 0.6, 1.4),
    surge: 0,
    leapT: 0,
    reelClickT: 0,
    overT: 0,
    slackT: 0,
    style: sp.fight,
  };
  G.tension = 0.45;
  G.phase = "fight"; G.phaseT = 0;
  G.shake = Math.max(G.shake, 0.35);
  splashParticles(G, fish.x, VIEW.waterY, 34, 1.1);
  sfx.hook(); sfx.splash(true);
  const remembered = fearOf(fish, G.lureId) > 0.1;
  setMessage(G, remembered
    ? `${fish.name} took it anyway — it half-remembers the ${lureById(G.lureId).name}. Hold to reel, keep tension in the green!`
    : `Hooked ${fish.name} the ${sp.name}! Hold to reel — keep the tension needle in the green band.`);
}

export function missBite(G) {
  const fish = G.biteFish;
  G.biteFish = null;
  if (fish) {
    fish.interest = 0.25;
    fish.mood = "fleeing"; fish.moodT = 1.2;
    fish.dir = fish.x > G.lure.x ? 1 : -1;
  }
  G.phase = "waiting"; G.phaseT = 0; G.waitT = 0;
  setMessage(G, "Too slow — it felt the hook and spat it. It will be warier now.");
  sfx.escape();
}

export function updateFight(G, dt, held) {
  const fish = G.hooked;
  const fight = G.fight;
  if (!fish || !fight) return;
  const sp = speciesById(fish.speciesId);
  const rod = rodById(G.rodId);
  const spot = spotById(G.spotId);

  // Surges: the fish's own rhythm, by species style.
  fight.surgeT -= dt;
  if (fight.surgeT <= 0) {
    fight.surgeT = range(G.rng, 0.9, 2.1);
    fight.surge = range(G.rng, 0.5, 1) * sp.strength;
    if (fight.style === "leap" && G.rng() < 0.55) {
      fight.leapT = 0.85;
      splashParticles(G, fish.x, VIEW.waterY, 44, 1.5);
      addRipple(G, fish.x, VIEW.waterY + 4, 1.4);
      G.shake = Math.max(G.shake, 0.3);
      sfx.splash(true);
      setMessage(G, `${fish.name} leaps! Ease off while it's airborne or the hook tears free.`);
    } else if (fight.style === "shake") {
      G.shake = Math.max(G.shake, 0.45);
      splashParticles(G, fish.x, VIEW.waterY, 30, 1.0);
    } else if (fight.style === "run") {
      setMessage(G, `${fish.name} runs for the ${G.spotId === "reeds" ? "reeds" : "far shore"}! Give line, don't clamp down.`);
    } else if (fight.style === "sulk") {
      setMessage(G, `${fish.name} sulks on the bottom. Pump: reel, rest, reel.`);
    }
  }
  fight.surge = Math.max(0, fight.surge - dt * 0.55);
  fight.leapT = Math.max(0, fight.leapT - dt);

  const airborne = fight.leapT > 0.25;
  const surgeForce = fight.surge * (fight.style === "sulk" ? 0.35 : 0.62);
  if (held) {
    G.tension += dt * (0.62 + surgeForce) / rod.forgive;
    const gain = (46 + rod.power * 38) * (1 - clamp(G.tension, 0, 1) * 0.35);
    fight.distance -= gain * dt * (airborne ? 0.25 : 1);
    fight.stamina -= dt * 0.055 * rod.power * (G.tension > 0.35 && G.tension < 0.82 ? 1.5 : 0.7);
    fight.reelClickT -= dt;
    if (fight.reelClickT <= 0) { fight.reelClickT = 0.09; sfx.reelClick(G.tension); }
  } else {
    G.tension -= dt * (0.85 - surgeForce * 0.4);
    fight.distance += dt * (14 + fight.surge * 58 * sp.strength);
    fight.stamina = clamp(fight.stamina + dt * 0.016, 0, 1);
  }
  G.tension = clamp(G.tension, 0, 1.18);
  fight.distance = clamp(fight.distance, 60, 860);

  // Fish position follows distance; depth follows style.
  const targetX = VIEW.pierX + 70 + fight.distance * 0.82;
  fish.x += (clamp(targetX, 300, 940) - fish.x) * Math.min(1, dt * 2.4);
  fish.dir = -1;
  let targetDepth = clamp(sp.depth[0] + fight.surge * 1.2, 0.3, spot.depthMax - 0.3);
  if (fight.style === "dive") targetDepth = clamp(targetDepth + 0.9, 0.3, spot.depthMax - 0.2);
  if (fight.style === "sulk") targetDepth = spot.depthMax - 0.45;
  if (fight.distance < 190) targetDepth = 0.35; // at the surface, near the net
  fish.depth += (targetDepth - fish.depth) * Math.min(1, dt * 1.8);
  fish.y = depthToY(fish.depth, spot);
  if (fight.leapT > 0) {
    const p = 1 - fight.leapT / 0.85;
    fish.y = VIEW.waterY - Math.sin(p * Math.PI) * 118;
    fish.leapAngle = -0.9 + p * 1.8;
  } else fish.leapAngle = 0;
  G.lure.x = fish.x - fish.length * 90;
  G.lure.y = fish.y - 4;
  if (G.rng() < dt * 6) splashParticles(G, fish.x, VIEW.waterY, 5, 0.5);

  // Failure: snapped line (too tight) or thrown hook (too slack, airborne).
  if (G.tension > 1.0) fight.overT += dt; else fight.overT = Math.max(0, fight.overT - dt * 2);
  if (G.tension < 0.06 && fight.surge > 0.3) fight.slackT += dt; else fight.slackT = Math.max(0, fight.slackT - dt * 2);
  if (fight.overT > 0.55) return escapeFish(G, "The line snapped like a guitar string.");
  if (fight.slackT > 0.8) return escapeFish(G, "Slack line — it shook the hook free.");
  if (fight.distance > 845) return escapeFish(G, "It reached the far reeds and the line went quiet.");

  // Success: close + tired = in the net.
  if (fight.distance <= 92 && fight.stamina < 0.72) return landFish(G);
  if (fight.stamina <= 0.02 && fight.distance < 260) return landFish(G);
}

function escapeFish(G, how) {
  const fish = G.hooked;
  const line = rememberEscape(G, fish, G.lureId);
  G.escapes += 1;
  fish.mood = "fleeing"; fish.moodT = 2.2; fish.dir = 1;
  fish.bubbleText = "✕ " + lureById(G.lureId).name;
  fish.bubbleT = 3;
  splashParticles(G, fish.x, VIEW.waterY, 40, 1.3);
  G.shake = Math.max(G.shake, 0.4);
  sfx.escape(); sfx.memory();
  const tail = ESCAPE_LINES[Math.floor(G.rng() * ESCAPE_LINES.length)];
  setBanner(G, `${fish.name} escaped`, `${how} ${tail}`, "#ffb3a0");
  setMessage(G, `${line}. Burned lure: switch with Q/E before you cast again.`);
  G.log.unshift({ kind: "escape", text: `${fish.name} (${speciesById(fish.speciesId).name}) escaped — remembers the ${lureById(G.lureId).name}.`, value: 0 });
  G.hooked = null; G.fight = null; G.biteFish = null;
  G.phase = "idle"; G.phaseT = 0; G.tension = 0;
  G.lure.inWater = false; G.lure.x = VIEW.rodTipX; G.lure.y = VIEW.rodTipY;
}

function landFish(G) {
  const fish = G.hooked;
  splashParticles(G, VIEW.pierX + 90, VIEW.waterY, 52, 1.5);
  burstStars(G, VIEW.pierX + 120, VIEW.waterY - 90, 22);
  G.flash = Math.max(G.flash, 0.35);
  sfx.land(); sfx.splash(true);
  landCatch(G, fish);
  G.hooked = null; G.fight = null; G.biteFish = null;
  G.phase = "idle"; G.phaseT = 0; G.tension = 0;
  G.lure.inWater = false; G.lure.x = VIEW.rodTipX; G.lure.y = VIEW.rodTipY;
}
