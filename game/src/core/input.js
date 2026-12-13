// Keyboard + mouse. One button does the fishing (hold to charge, release to
// cast, tap on the bite, hold/release to work the tension band) so the game
// is readable in a screenshot and playable with either hand.
import { ensureAudio } from "./audio.js";
import { LURES } from "../data/lures.js";
import { SPOTS, TIMES } from "../data/spots.js";

export function attachInput(G, canvas, actions) {
  const toGame = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * 1280,
      y: ((ev.clientY - rect.top) / rect.height) * 720,
    };
  };
  canvas.addEventListener("pointermove", (ev) => {
    const p = toGame(ev);
    G.mouse.x = p.x; G.mouse.y = p.y;
    if (p.x < 960) G.aimX = Math.max(330, Math.min(940, p.x));
  });
  canvas.addEventListener("pointerdown", (ev) => {
    ensureAudio(G);
    const p = toGame(ev);
    G.mouse.x = p.x; G.mouse.y = p.y; G.mouse.down = true;
    if (actions.onPress(p.x, p.y)) return;
    actions.primaryDown();
  });
  window.addEventListener("pointerup", () => {
    if (G.mouse.down) actions.primaryUp();
    G.mouse.down = false;
  });
  window.addEventListener("keydown", (ev) => {
    if (ev.repeat) return;
    ensureAudio(G);
    const k = ev.key.toLowerCase();
    G.keys.add(k);
    if (k === " " || k === "enter") { ev.preventDefault(); actions.primaryDown(); }
    if (k >= "1" && k <= "4") {
      const spot = SPOTS[Number(k) - 1];
      if (spot) actions.setSpot(spot.id);
    }
    if (k === "q" || k === "e") actions.cycleLure(k === "e" ? 1 : -1);
    if (k === "t") {
      const i = TIMES.findIndex((t) => t.id === G.timeId);
      actions.setTime(TIMES[(i + 1) % TIMES.length].id);
    }
    if (k === "l") actions.setPanel("log");
    if (k === "b") actions.setPanel("shop");
    if (k === "m") actions.setPanel("lake");
    if (k === "a") actions.toggleAutopilot();
    if (k === "s" && G.panel === "shop") actions.sellAll();
    const lureIndex = ["z", "x", "c", "v", "n", "j", "k", "o"].indexOf(k);
    if (lureIndex >= 0 && LURES[lureIndex]) actions.equipLure(LURES[lureIndex].id);
  });
  window.addEventListener("keyup", (ev) => {
    const k = ev.key.toLowerCase();
    G.keys.delete(k);
    if (k === " " || k === "enter") actions.primaryUp();
  });
}
export function primaryHeld(G) {
  return G.mouse.down || G.keys.has(" ") || G.keys.has("enter") || (G.autopilot && G.autoHold);
}
