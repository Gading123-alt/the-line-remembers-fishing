// LANTERN TIDE content: 120 nights, 36 species, 24 lures, 18 spots and
// 9 keepers who remember every fish you release. Counts are real arrays.
export const SPOTS = [
  'Mirror Dock', 'Bell Buoy', 'Reed Cathedral', 'Sunken Tram', 'Lantern Steps',
  'Eel Orchard', 'The Glass Shallows', 'Ferry Wreck', 'Moonmilk Cove',
  'Drowned Bandstand', 'Salt Stairs', 'Herons Balcony', 'The Quiet Lock',
  'Candlefish Bay', 'Old Levee End', 'Starfall Pier', 'The Deep Chapel', 'Throne Shoal',
];
export const KEEPERS = [
  ['Mara of the Reeds', 'remembers every release'], ['Old Fen', 'pays +35% after mercy'],
  ['Sister Brine', 'blesses bright lures'], ['Tom the Ferryman', 'knows the deep spots'],
  ['Auntie Lamp', 'refills oil for kind hands'], ['The Bell Keeper', 'hears rare fish coming'],
  ['Ivo Netmender', 'repairs torn lines free'], ['Mother Shoal', 'guards the nursery water'],
  ['The Last Keeper', 'waits at Throne Shoal'],
];
// species: [name, rarity 1-5, base price, fight, colour, note]
export const SPECIES = [
  ['Lantern Minnow', 1, 4, 1, '#ffe66d', 'gathers where your light falls'],
  ['Mud Perch', 1, 5, 2, '#a3b18a', 'bites anything, regrets nothing'],
  ['Reed Pike', 2, 11, 4, '#588157', 'ambushes from the cathedral reeds'],
  ['Glass Carp', 2, 13, 3, '#caf0f8', 'you can see its heartbeat'],
  ['Bell Eel', 3, 22, 5, '#ffd166', 'rings faintly when it turns'],
  ['Candlefish', 2, 12, 2, '#ffb703', 'its flame never quite goes out'],
  ['Salt Trout', 2, 14, 4, '#e0fbfc', 'tastes of the far sea'],
  ['Tram Catfish', 3, 26, 6, '#6c757d', 'lives in the sunken tram, pays no fare'],
  ['Moonmilk Koi', 4, 48, 5, '#fff1d6', 'white as spilled moonlight'],
  ['Herons Regret', 3, 24, 5, '#90e0ef', 'too fast for the heron, once'],
  ['Levee Sturgeon', 4, 55, 8, '#495057', 'older than the levee it guards'],
  ['Starfall Smelt', 3, 21, 3, '#cdb4db', 'falls upward on clear nights'],
  ['Choir Bass', 3, 25, 6, '#4361ee', 'hums in four-part harmony'],
  ['Ferrymans Coin', 4, 60, 4, '#f4d35e', 'flat, gold, and always heads'],
  ['Nursery Guardian', 5, 120, 9, '#80ed99', 'release her; the keepers insist'],
  ['Throne Leviathan', 5, 240, 12, '#ef476f', 'the lake, wearing a fish'],
  ['Pocket Perch', 1, 3, 1, '#b7e4c7', 'fits in a pocket, chooses not to'],
  ['Dusk Goby', 1, 6, 2, '#f4a261', 'only bites at last light'],
  ['Oilskin Ray', 3, 28, 6, '#264653', 'smells of lamp oil and storms'],
  ['Paper Salmon', 2, 15, 4, '#ffafcc', 'folds itself upstream'],
  ['Gravel Loach', 1, 5, 2, '#adb5bd', 'a stone that occasionally swims'],
  ['Velvet Tench', 2, 16, 3, '#5a189a', 'soft as a kept secret'],
  ['Copper Bream', 2, 13, 3, '#bc6c25', 'worth more polished'],
  ['Winter Whitefish', 3, 23, 5, '#edf6f9', 'cold to the touch, kind eyes'],
  ['Amber Jackal-Fish', 4, 52, 8, '#ee6c4d', 'hunts in packs, laughs'],
  ['Silent Drum', 3, 27, 6, '#3d405b', 'you feel it before you hear it'],
  ['Lantern Sharklet', 4, 58, 9, '#118ab2', 'small shark, big lantern'],
  ['Mothers Lullaby', 5, 150, 7, '#ffc8dd', 'the lake sings her to sleep'],
  ['Rust Minnow', 1, 4, 1, '#cb997e', 'orange with old iron'],
  ['Rainbow Smelt', 2, 12, 3, '#06d6a0', 'seven colours, one mood'],
  ['Deep Chapel Cod', 4, 64, 8, '#073b4c', 'prays at depth, bites at dusk'],
  ['Saffron Pike', 3, 29, 6, '#ffb703', 'worth its weight in spice'],
  ['Ghost Gudgeon', 3, 20, 4, '#dee2e6', 'half here, half remembered'],
  ['Ember Trout', 4, 57, 8, '#e76f51', 'warm as a banked fire'],
  ['First Fish', 5, 200, 10, '#ffffff', 'the one every keeper remembers'],
  ['Last Light Ling', 5, 180, 11, '#ffd60a', 'bites only when oil runs low'],
];
// lure: [name, price, brightness, species bias]
export const LURES = [
  ['Bare Hook', 0, 1, 'any'], ['Wax Moth', 6, 2, 'minnow'], ['Copper Spoon', 9, 3, 'perch'],
  ['Glow Bead', 12, 4, 'candlefish'], ['Reed Fly', 8, 2, 'pike'], ['Bell Jig', 18, 4, 'eel'],
  ['Moon Pearl', 30, 6, 'koi'], ['Salt Shrimp', 14, 3, 'trout'], ['Tram Token', 22, 3, 'catfish'],
  ['Heron Feather', 20, 4, 'regret'], ['Levee Stone', 26, 2, 'sturgeon'], ['Star Chip', 34, 7, 'smelt'],
  ['Choir Reed', 28, 5, 'bass'], ['Gold Coin', 45, 6, 'coin'], ['Nursery Leaf', 40, 5, 'guardian'],
  ['Throne Scale', 90, 9, 'leviathan'], ['Pocket Pebble', 4, 1, 'perch'], ['Dusk Wing', 10, 3, 'goby'],
  ['Oilskin Strip', 24, 4, 'ray'], ['Paper Crane', 16, 3, 'salmon'], ['Velvet Ribbon', 19, 4, 'tench'],
  ['Ember Coal', 38, 8, 'trout'], ['First Feather', 70, 8, 'first'], ['Last Light Wick', 66, 10, 'ling'],
];
export const NIGHTS = [];
for (let i = 0; i < 120; i++) {
  NIGHTS.push({
    n: i + 1, moon: ['new', 'crescent', 'half', 'gibbous', 'full'][i % 5],
    weather: ['still', 'breeze', 'rain', 'mist', 'storm edge'][Math.floor(i / 3) % 5],
    goal: 40 + i * 3, rareBoost: Math.floor(i / 30),
  });
}
export const COUNTS = {
  nights: NIGHTS.length, species: SPECIES.length, lures: LURES.length,
  spots: SPOTS.length, keepers: KEEPERS.length,
};
