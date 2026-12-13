// Every fish in the lake is an individual with a name. When one escapes it
// keeps its name, its scar, and its memory of your lure — and the log book
// writes it down, so meeting "Old Scarface" again means something.
export const FISH_FIRST_NAMES = [
  "Old", "Little", "Captain", "Aunt", "Uncle", "Sister", "Brother", "Widow",
  "Professor", "General", "Mother", "Father", "Cousin", "Doctor", "Judge",
];
export const FISH_SECOND_NAMES = [
  "Scarface", "One-Eye", "Silver", "Bishop", "Marble", "Copper", "Willow",
  "Thunder", "Lantern", "Ember", "Ghost", "Anchor", "Velvet", "Ironjaw",
  "Moon", "Ledger", "Spoon", "Harbour", "Winter", "Cinder", "Pearl", "Slate",
];
export const ESCAPE_LINES = [
  "It will remember that lure.",
  "Gone — and now it knows your trick.",
  "The lake keeps the receipt.",
  "That fish just got an education.",
  "It leaves with a scar and a story.",
];
export const CATCH_LINES = [
  "Landed clean. The log book approves.",
  "In the net, heavy and shining.",
  "The day just got worth more.",
  "A fair fight, fairly won.",
  "It fought like it remembered you.",
];
export const MEMORY_LINES = [
  "remembers the {lure}",
  "will not touch the {lure} again",
  "still tastes the {lure} hook",
  "told the others about the {lure}",
];
export const DAY_GOALS = [
  { id: "first", label: "Land your first fish", target: 1, kind: "catches" },
  { id: "five", label: "Land 5 fish today", target: 5, kind: "catches" },
  { id: "worth", label: "Make the day worth $150", target: 150, kind: "value" },
  { id: "species", label: "Catch 4 different species", target: 4, kind: "species" },
  { id: "grudge", label: "Land a fish that remembered you", target: 1, kind: "grudge" },
];
