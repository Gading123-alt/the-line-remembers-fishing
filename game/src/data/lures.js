// Eight lures. This is the heart of the game: a fish that escapes remembers
// the exact lure that hurt it and will not touch that lure again for a long
// while — so the tray is a memory puzzle, not a damage ladder.
export const LURES = [
  { id: "red-spoon", name: "Red Spoon", color: "#d63a2e", accent: "#f4f0e2", shape: "spoon",
    price: 0, sink: 0.55, flash: 0.9, noise: 0.4, blurb: "Wobbles like a wounded minnow. Trout cannot leave it alone." },
  { id: "gold-spinner", name: "Gold Spinner", color: "#e8b34b", accent: "#fff3cf", shape: "spinner",
    price: 0, sink: 0.4, flash: 1.0, noise: 0.55, blurb: "A coin of sunlight on a wire. Perch chase the glitter." },
  { id: "olive-fly", name: "Olive Fly", color: "#7d8a3a", accent: "#e8e2c8", shape: "fly",
    price: 0, sink: 0.12, flash: 0.25, noise: 0.05, blurb: "Feather and thread. Lands like a rumour, bites like a secret." },
  { id: "chartreuse-crank", name: "Chartreuse Crank", color: "#b8d62e", accent: "#2e4a1e", shape: "crank",
    price: 35, sink: 0.7, flash: 0.7, noise: 0.9, blurb: "Rattles loud enough to annoy a bass into violence." },
  { id: "silver-shad", name: "Silver Shad", color: "#cfd8dc", accent: "#5e7d8a", shape: "shad",
    price: 55, sink: 0.65, flash: 0.95, noise: 0.3, blurb: "A mirror with fins. Pike and char strike the reflection." },
  { id: "copper-minnow", name: "Copper Minnow", color: "#b87333", accent: "#f4d9b0", shape: "shad",
    price: 80, sink: 0.8, flash: 0.8, noise: 0.35, blurb: "Sinks fast to where the old brown trout keep their grudges." },
  { id: "frog-pop", name: "Frog Popper", color: "#4a8a3a", accent: "#e8e23a", shape: "frog",
    price: 120, sink: 0.05, flash: 0.4, noise: 1.0, blurb: "Pops on the surface. Everything below looks up angry." },
  { id: "night-crawler", name: "Night Crawler", color: "#8a4a5e", accent: "#c88a9a", shape: "worm",
    price: 160, sink: 0.9, flash: 0.15, noise: 0.1, blurb: "Down to the dark floor, where catfish and sturgeon dream." },
];
export function lureById(id) { return LURES.find((l) => l.id === id) || LURES[0]; }

// Rods change the fight, not the fish: a softer rod forgives a heavy hand,
// a stiff rod lands big fish before they reach the reeds.
export const RODS = [
  { id: "willow", name: "Willow Rod", price: 0, power: 1.0, forgive: 1.0, cast: 1.0,
    blurb: "Bends like a green branch. Honest, forgiving, free." },
  { id: "glass", name: "Glass Rod", price: 90, power: 1.18, forgive: 1.12, cast: 1.1,
    blurb: "Deep bend, slow recovery. The tension band widens." },
  { id: "carbon", name: "Carbon Rod", price: 220, power: 1.42, forgive: 0.92, cast: 1.25,
    blurb: "Light as a rumour, stiff as a verdict. Casts to the far shore." },
  { id: "heirloom", name: "Grandfather's Rod", price: 480, power: 1.7, forgive: 1.25, cast: 1.4,
    blurb: "Sixty seasons of fish remember this rod too." },
];
export function rodById(id) { return RODS.find((r) => r.id === id) || RODS[0]; }
