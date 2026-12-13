// Screenshot staging: deterministic scenes rendered by the game's own code.
// ?shot=cover|fight|log|night freezes a composed moment — the cover is the
// leap: a scarred rainbow trout airborne on a singing line, splash frozen,
// catch counter and day worth in frame. No editing, no compositing.
import { VIEW, setBanner, setMessage, depthToY } from "./core/state.js";
import { spotById } from "./data/spots.js";
import { splashParticles, burstStars, addRipple } from "./render/particles.js";
import { rememberEscape } from "./sim/memory.js";

function seedLog(G) {
  G.catches = 7;
  G.escapes = 2;
  G.dayValue = 214;
  G.coins = 96;
  G.bestWeight = 4.6;
  G.speciesCaught = new Set(["rainbow-trout", "largemouth-bass", "golden-perch", "northern-pike", "brown-trout"]);
  G.grudgeLanded = 1;
  G.goalsDone = new Set(["first", "five", "worth", "species", "grudge"]);
  G.ownedLures = new Set(["red-spoon", "gold-spinner", "olive-fly", "chartreuse-crank", "silver-shad"]);
  G.log = [
    { kind: "catch", text: "Aunt Ember — Rainbow Trout, 1.84 kg, $31 on the Gold Spinner", value: 31, sold: false },
    { kind: "escape", text: "Captain Ironjaw (Muskellunge) escaped — remembers the Red Spoon.", value: 0 },
    { kind: "catch", text: "Old Bishop — Largemouth Bass, 2.90 kg, $44 on the Chartreuse Crank (it remembered you!)", value: 44, sold: false },
    { kind: "catch", text: "Widow Pearl — Ghost Koi, 6.40 kg, $168 on the Olive Fly", value: 168, sold: true },
    { kind: "catch", text: "Little Lantern — Golden Perch, 620 g, $13 on the Gold Spinner", value: 13, sold: false },
    { kind: "escape", text: "Professor Slate (Brown Trout) escaped — remembers the Copper Minnow.", value: 0 },
    { kind: "goal", text: "Goal complete: Catch 4 different species (+$25)", value: 0 },
  ];
}
function placeFish(G, speciesId, x, depth, patch = {}) {
  G._staged = G._staged || new Set();
  const fish = G.fish.find((f) => f.speciesId === speciesId && !G._staged.has(f))
    || G.fish.find((f) => !G._staged.has(f)) || G.fish[0];
  G._staged.add(fish);
  fish.speciesId = speciesId;
  const spot = spotById(G.spotId);
  Object.assign(fish, patch);
  fish.x = x; fish.homeX = x; fish.depth = depth;
  fish.y = depthToY(depth, spot);
  fish.dir = patch.dir || 1;
  return fish;
}

export function stageShot(G, name) {
  G.frozen = true;
  G.t = 12.4;
  seedLog(G);
  if (name === "cover") {
    G.spotId = "pier"; G.timeId = "dusk"; G.weatherIndex = 1;
    G.lureId = "gold-spinner"; G.panel = "log";
    const hero = placeFish(G, "rainbow-trout", 692, 0.4, {
      name: "Aunt Ember", length: 0.62, weight: 2.4, sizeT: 0.95, scars: 2, escapes: 2,
      value: 38, dir: -1, phase: 2.1,
    });
    hero.memory = { "red-spoon": 0.95 };
    hero.leapAngle = -0.34;
    hero.y = VIEW.waterY - 40;
    G.hooked = hero;
    G.phase = "fight"; G.tension = 0.78;
    G.fight = { stamina: 0.46, distance: 330, surgeT: 9, surge: 0.7, leapT: 0.5, reelClickT: 9, overT: 0, slackT: 0, style: "leap" };
    G.lure.x = hero.x - 58; G.lure.y = hero.y + 6; G.lure.inWater = true;
    splashParticles(G, hero.x - 30, VIEW.waterY, 90, 1.7);
    splashParticles(G, hero.x + 60, VIEW.waterY, 46, 1.15);
    burstStars(G, hero.x, hero.y - 70, 14);
    addRipple(G, hero.x, VIEW.waterY + 5, 1.7);
    addRipple(G, hero.x - 90, VIEW.waterY + 5, 1.1);
    setBanner(G, "Aunt Ember leaps!", "Rainbow Trout · scarred twice · she remembers the Red Spoon — not the Gold Spinner", "#ffe9a8");
    G.banner.t = 0.6;
    setMessage(G, "She remembers the Red Spoon, so we tied on the Gold Spinner. Ease off while she's airborne!");
    placeFish(G, "golden-perch", 470, 1.5, { name: "Little Lantern", dir: 1 });
    placeFish(G, "largemouth-bass", 830, 1.1, { name: "Old Bishop", dir: -1, scars: 1 });
    placeFish(G, "koi-ghost", 560, 2.0, { name: "Widow Pearl", dir: 1, scars: 2, bubbleText: "✕ Red Spoon — I remember.", bubbleT: 3 });
    placeFish(G, "northern-pike", 880, 2.4, { name: "General Velvet", dir: -1 });
  } else if (name === "fight") {
    G.spotId = "reeds"; G.timeId = "dawn"; G.weatherIndex = 2;
    G.lureId = "silver-shad"; G.panel = "lake";
    const muskie = placeFish(G, "muskellunge", 720, 1.2, {
      name: "Captain Ironjaw", length: 1.28, weight: 13.8, sizeT: 0.92, scars: 3, escapes: 3, value: 132, dir: -1,
    });
    muskie.memory = { "red-spoon": 0.97, "chartreuse-crank": 0.85 };
    rememberEscape(G, muskie, "frog-pop");
    muskie.bubbleText = "✕ Red Spoon — I remember.";
    muskie.bubbleT = 3;
    G.hooked = muskie;
    G.phase = "fight"; G.tension = 0.64;
    G.fight = { stamina: 0.68, distance: 470, surgeT: 9, surge: 0.55, leapT: 0, reelClickT: 9, overT: 0, slackT: 0, style: "run" };
    G.lure.x = muskie.x - 96; G.lure.y = muskie.y - 4; G.lure.inWater = true;
    splashParticles(G, muskie.x, VIEW.waterY, 56, 1.25);
    addRipple(G, muskie.x, VIEW.waterY + 5, 1.5);
    setMessage(G, "Captain Ironjaw runs for the reeds! He refuses the Red Spoon and Chartreuse Crank — the Silver Shad fooled him.");
    placeFish(G, "largemouth-bass", 500, 0.9, { name: "Old Bishop", dir: 1, scars: 1 });
    placeFish(G, "bluegill", 420, 0.7, { name: "Sister Pearl", dir: 1 });
    placeFish(G, "northern-pike", 880, 2.0, { name: "Uncle Thunder", dir: -1 });
  } else if (name === "log") {
    G.spotId = "rocks"; G.timeId = "noon"; G.weatherIndex = 0;
    G.lureId = "olive-fly"; G.panel = "shop";
    G.phase = "waiting"; G.waitT = 3;
    G.lure.x = 640; G.lure.depth = 0.5;
    G.lure.y = depthToY(0.5, spotById("rocks"));
    G.lure.inWater = true;
    const brown = placeFish(G, "brown-trout", 700, 0.8, {
      name: "Professor Slate", length: 0.66, weight: 3.8, sizeT: 0.9, scars: 2, value: 41, dir: -1,
      bubbleText: "✕ Copper Minnow — I remember.", bubbleT: 3,
    });
    brown.memory = { "copper-minnow": 0.94, "red-spoon": 0.6 };
    placeFish(G, "arctic-char", 520, 2.2, { name: "Mother Cinder", dir: 1 });
    placeFish(G, "rainbow-trout", 850, 1.3, { name: "Cousin Ember", dir: -1 });
    addRipple(G, 640, VIEW.waterY + 4, 0.8);
    setMessage(G, "Professor Slate inspects the Olive Fly. He remembers the Copper Minnow — this lure is new to him.");
  } else if (name === "night") {
    G.spotId = "deep"; G.timeId = "night"; G.weatherIndex = 3;
    G.lureId = "olive-fly"; G.panel = "log";
    G.ownedLures.add("night-crawler");
    G.lureId = "night-crawler";
    G.phase = "bite-window"; G.biteTimer = 0.6; G.tension = 0.6;
    G.lure.x = 660; G.lure.depth = 3.4;
    G.lure.y = depthToY(3.4, spotById("deep"));
    G.lure.inWater = true;
    const sturgeon = placeFish(G, "sturgeon", 730, 3.5, {
      name: "General Slate", length: 1.52, weight: 24.5, sizeT: 0.95, scars: 1, value: 235, dir: -1,
    });
    sturgeon.memory = { "gold-spinner": 0.9 };
    G.biteFish = sturgeon;
    placeFish(G, "channel-catfish", 520, 3.0, { name: "Father Anchor", dir: 1 });
    placeFish(G, "walleye", 860, 2.4, { name: "Widow Moon", dir: -1 });
    splashParticles(G, 660, VIEW.waterY, 30, 0.9);
    addRipple(G, 660, VIEW.waterY + 4, 1.2);
    setMessage(G, "BITE in the deep hole — something ancient took the Night Crawler. Tap NOW!");
  }
  // Advance particles a touch so bursts hang frozen mid-air, not at origin.
  for (const p of G.particles) {
    p.t = p.life * 0.32;
    p.x += p.vx * 0.16;
    p.y += p.vy * 0.16 + (p.kind === "drop" ? 22 : 0);
  }
  return G;
}
