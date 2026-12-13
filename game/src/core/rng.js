// Deterministic seeded random: the same lake every load, so a fish that
// learned to fear your red spoon yesterday is the same fish today.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const TAU = Math.PI * 2;
export function pick(rng, arr) { return arr[Math.floor(rng() * arr.length) % arr.length]; }
export function range(rng, lo, hi) { return lo + rng() * (hi - lo); }
export function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
export function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
export function formatMoney(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
export function formatWeight(kg) { return kg >= 1 ? kg.toFixed(2) + " kg" : Math.round(kg * 1000) + " g"; }
