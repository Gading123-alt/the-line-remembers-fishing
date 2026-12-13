// LANTERN TIDE state. One resource, three jobs: lamp oil is your light
// radius on the water, the brightness that draws rare fish, and the clock
// that ends the night. Bright fishing earns more and ends sooner.
import { KEEPERS, LURES, NIGHTS, SPECIES, SPOTS } from './data.js';

let seed = 14072026;
export function rng() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
export function reseed(n) { seed = n >>> 0; }

export function newNight(index = 0) {
  reseed(5000 + index * 211);
  return {
    index, spec: NIGHTS[index % NIGHTS.length], spot: index % SPOTS.length,
    oil: 100, maxOil: 100, coins: 60, lure: 6, phase: 'ready', // ready|cast|fight|caught
    tension: 0, fish: null, fishHp: 0, bobber: 0.62, castT: 0,
    caught: 0, released: 0, kept: 0, escaped: 0, mercy: 0,
    keeperMemory: KEEPERS.map(() => 0),
    log: [`Night ${index + 1} at ${SPOTS[index % SPOTS.length]}. The oil is light, bait and clock.`],
    over: null, fx: [], manual: false, journal: [],
  };
}
export const lightRadius = s => 60 + (s.oil / s.maxOil) * 300 + LURES[s.lure][2] * 9;
export function log(s, line) { s.log.push(line); if (s.log.length > 7) s.log.shift(); }

export function cast(s) {
  if (s.phase !== 'ready' || s.over) return;
  s.phase = 'cast'; s.castT = 0;
  s.oil = Math.max(0, s.oil - 2); // every cast burns a little night
  log(s, `Cast at ${SPOTS[s.spot]} with the ${LURES[s.lure][0]}. Oil ${Math.round(s.oil)}.`);
}
export function biteCheck(s) {
  // Brighter water draws rarer fish: brightness is bought with oil.
  const bright = lightRadius(s) / 420;
  const roll = rng() + bright * 0.42 + s.spec.rareBoost * 0.05;
  let rarity = roll > 1.62 ? 5 : roll > 1.34 ? 4 : roll > 1.02 ? 3 : roll > 0.66 ? 2 : 1;
  const pool = SPECIES.map((sp, i) => [sp, i]).filter(([sp]) => sp[1] === rarity);
  const [sp, idx] = pool[Math.floor(rng() * pool.length)];
  s.fish = { idx, name: sp[0], rarity: sp[1], price: sp[2], fight: sp[3], colour: sp[4], note: sp[5],
    weight: Math.round((0.4 + rng() * sp[3] * 0.9) * 10) / 10 };
  s.fishHp = 30 + sp[3] * 9;
  s.phase = 'fight'; s.tension = 0.45;
  log(s, `Bite! ${s.fish.name} (${s.fish.weight} kg, rarity ${rarity}). Keep tension in the green band.`);
}
export function reel(s, effort = 0.16) {
  if (s.phase !== 'fight') return;
  const pull = 0.1 + rng() * 0.22 + s.fish.fight * 0.012;
  s.tension += effort - pull * 0.55;
  s.oil = Math.max(0, s.oil - 0.7); // fighting burns the night faster
  if (s.tension > 1) { s.escaped++; s.phase = 'ready'; s.fish = null; log(s, 'Line snapped! Tension left the band.'); return; }
  if (s.tension < 0.08) { s.escaped++; s.phase = 'ready'; s.fish = null; log(s, 'Too slack — the fish shook the hook.'); return; }
  const inBand = s.tension > 0.34 && s.tension < 0.78;
  s.fishHp -= inBand ? 16 : 6;
  s.fx.push({ kind: 'splash', t: 0, big: inBand });
  if (s.fishHp <= 0) { s.phase = 'caught'; s.caught++; log(s, `Landed: ${s.fish.name}. Keep it, or release it and be remembered.`); }
}
export function decide(s, keep) {
  if (s.phase !== 'caught') return;
  const keeper = s.spot % KEEPERS.length;
  if (keep) {
    const mercyBonus = 1 + Math.min(0.35, s.mercy * 0.05);
    const price = Math.round(s.fish.price * mercyBonus * (0.8 + s.fish.weight / 6));
    s.coins += price; s.kept++;
    log(s, `Kept ${s.fish.name}: +${price} coins${mercyBonus > 1 ? ` (mercy bonus x${mercyBonus.toFixed(2)})` : ''}.`);
    s.journal.push([s.fish.name, s.fish.weight, price, 'kept']);
  } else {
    s.released++; s.mercy++;
    s.keeperMemory[keeper]++;
    s.oil = Math.min(s.maxOil, s.oil + 4); // Auntie Lamp refills kind hands
    log(s, `Released ${s.fish.name}. ${KEEPERS[keeper][0]} remembers (${s.keeperMemory[keeper]}x). +4 oil.`);
    s.journal.push([s.fish.name, s.fish.weight, 0, 'released']);
  }
  s.fish = null; s.phase = 'ready';
  if (s.oil <= 0) endNight(s);
}
export function tick(s, dt) {
  if (s.over) return;
  s.oil = Math.max(0, s.oil - dt * 0.55); // the lantern burns whether you fish or not
  if (s.phase === 'cast') { s.castT += dt; if (s.castT > 1.1) biteCheck(s); }
  if (s.oil <= 0 && s.phase !== 'caught') endNight(s);
}
function endNight(s) {
  s.over = s.coins >= s.spec.goal ? 'goal met' : 'oil spent';
  log(s, `Night over: ${s.over}. Coins ${s.coins} of goal ${s.spec.goal}. Mercy remembered ${s.mercy} times.`);
}
export function autopilotStep(s) {
  // Cold play: casts, reels inside the band, releases rare fish for mercy,
  // keeps common ones, and the night runs to its end with zero clicks.
  if (s.over) return;
  tick(s, 0.5);
  if (s.phase === 'ready') {
    if (rng() < 0.18) { s.spot = (s.spot + 1) % SPOTS.length; log(s, `Rowed to ${SPOTS[s.spot]}.`); }
    cast(s);
  } else if (s.phase === 'fight') {
    reel(s, s.tension < 0.5 ? 0.2 : 0.07);
  } else if (s.phase === 'caught') {
    decide(s, s.fish.rarity < 3 || (s.fish.rarity === 3 && rng() < 0.5) || s.coins < s.spec.goal * 0.4);
  }
}
