// One state object for the whole lake. Phases:
//   idle -> charging -> cast-flight -> sinking -> waiting -> bite-window
//   -> fight -> landed / escaped -> idle.  The shop and log are overlays
//   on the right panel, never a separate screen, so the water never hides.
import { makeRng } from "./rng.js";

export const VIEW = { w: 1280, h: 720, waterY: 302, panelX: 972, pierX: 196, rodTipX: 268, rodTipY: 196 };

export function createGame(seed = 20261213) {
  return {
    rng: makeRng(seed),
    t: 0,
    phase: "idle",
    phaseT: 0,
    spotId: "pier",
    timeId: "dusk",
    weatherIndex: 1,
    lureId: "red-spoon",
    rodId: "willow",
    ownedLures: new Set(["red-spoon", "gold-spinner", "olive-fly"]),
    ownedRods: new Set(["willow"]),
    coins: 40,
    catches: 0,
    escapes: 0,
    dayValue: 0,
    bestWeight: 0,
    speciesCaught: new Set(),
    grudgeLanded: 0,
    log: [],
    panel: "log", // log | shop | lake (fish memories)
    fish: [],
    lure: { x: VIEW.rodTipX, y: VIEW.rodTipY, vx: 0, vy: 0, depth: 0, inWater: false },
    castPower: 0,
    castTargetX: 620,
    aimX: 620,
    hooked: null,
    tension: 0,
    lineSlack: 0,
    fight: null,
    biteFish: null,
    biteTimer: 0,
    message: "Hold SPACE (or mouse) to charge the cast. Every fish remembers the lure that hurt it.",
    messageT: 0,
    banner: null,
    particles: [],
    ripples: [],
    shake: 0,
    flash: 0,
    autopilot: false,
    frozen: false,
    castCount: 0,
    memoryEvents: 0,
    goalsDone: new Set(),
    mouse: { x: 620, y: 360, down: false },
    keys: new Set(),
    soundOn: true,
  };
}

export function setMessage(G, text) {
  G.message = text;
  G.messageT = 0;
}
export function setBanner(G, title, sub, color = "#ffe3b3") {
  G.banner = { title, sub, color, t: 0, life: 2.6 };
}
export function depthToY(depth, spot) {
  const maxDepth = spot ? spot.depthMax : 3.2;
  return VIEW.waterY + 26 + (depth / maxDepth) * (VIEW.h - VIEW.waterY - 96);
}
export function yToDepth(y, spot) {
  const maxDepth = spot ? spot.depthMax : 3.2;
  return ((y - VIEW.waterY - 26) / (VIEW.h - VIEW.waterY - 96)) * maxDepth;
}
