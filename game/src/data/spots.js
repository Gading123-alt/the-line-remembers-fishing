// Four spots and four times of day. Where and when you cast decides which
// memories you meet: bass own the reeds at dawn, walleye own the rocks at
// dusk, and the deep hole belongs to things with whiskers and armour.
export const SPOTS = [
  { id: "pier", name: "Old Pier", key: "1", depthMax: 3.2, snag: 0.05,
    palette: { skyTop: "#7ec8e3", skyLow: "#f7e3b0", waterTop: "#2e8aa8", waterDeep: "#0d4a63", hill: "#4a7d6b" },
    favours: ["rainbow-trout", "golden-perch", "bluegill", "koi-ghost"],
    blurb: "Planks, a bucket, and trout cruising the shadow line." },
  { id: "reeds", name: "Reed Beds", key: "2", depthMax: 2.6, snag: 0.22,
    palette: { skyTop: "#8fd0c0", skyLow: "#f2e8b8", waterTop: "#2a8a7d", waterDeep: "#0b4a42", hill: "#3d6b52" },
    favours: ["largemouth-bass", "northern-pike", "bluegill", "muskellunge"],
    blurb: "Green walls with teeth inside. Bass ambush, pike patrol." },
  { id: "rocks", name: "Granite Rocks", key: "3", depthMax: 4.4, snag: 0.14,
    palette: { skyTop: "#6a9fd8", skyLow: "#f7c98a", waterTop: "#2a6aa8", waterDeep: "#0a3463", hill: "#54687c" },
    favours: ["brown-trout", "walleye", "arctic-char", "rainbow-trout"],
    blurb: "Cold seams between boulders. Old fish, older grudges." },
  { id: "deep", name: "The Deep Hole", key: "4", depthMax: 5.4, snag: 0.08,
    palette: { skyTop: "#4a6aa8", skyLow: "#d8a87a", waterTop: "#1e5a7d", waterDeep: "#06283d", hill: "#33475e" },
    favours: ["channel-catfish", "sturgeon", "walleye", "arctic-char"],
    blurb: "Five metres down it is always night. Something huge lives there." },
];
export function spotById(id) { return SPOTS.find((s) => s.id === id) || SPOTS[0]; }

export const TIMES = [
  { id: "dawn", name: "Dawn", clock: "05:40", sun: 0.16, warmth: 0.85, activity: 1.25,
    sky: ["#5e7db8", "#f7b267", "#ffe3b3"], water: ["#2e7d9e", "#0d4258"] },
  { id: "noon", name: "Noon", clock: "12:10", sun: 0.92, warmth: 0.25, activity: 0.8,
    sky: ["#4aa3df", "#a8dcf2", "#eaf7ff"], water: ["#2e9ec4", "#0d5a7d"] },
  { id: "dusk", name: "Dusk", clock: "19:20", sun: 0.3, warmth: 1.0, activity: 1.35,
    sky: ["#3a4a8a", "#e86a4a", "#ffc98a"], water: ["#2a6a8a", "#0a3547"] },
  { id: "night", name: "Night", clock: "22:45", sun: 0.02, warmth: 0.1, activity: 0.95,
    sky: ["#0a1a33", "#1e3a5e", "#3a5e7d"], water: ["#14425e", "#041c2c"] },
];
export function timeById(id) { return TIMES.find((t) => t.id === id) || TIMES[0]; }

export const WEATHERS = [
  { id: "calm", name: "Glassy calm", wind: 0.1, ripple: 0.25, bite: 1.0 },
  { id: "breeze", name: "Light breeze", wind: 0.45, ripple: 0.6, bite: 1.12 },
  { id: "chop", name: "Chop on the water", wind: 0.8, ripple: 1.0, bite: 1.2 },
  { id: "rain", name: "Warm rain", wind: 0.55, ripple: 1.25, bite: 1.3 },
];
