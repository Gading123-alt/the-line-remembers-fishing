# the-line-remembers-fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Gading123-alt/the-line-remembers-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Gading123-alt/the-line-remembers-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**THE LINE REMEMBERS** — every fish is a named individual that remembers the
lure that hurt it. A fish that escapes keeps its scar, refuses that lure by
name ("✕ Red Spoon — I remember."), and tells the log book. Winning means
reading the lake's memory and rotating what you tie on.

12 species drawn like themselves (leaping rainbow trout, duckbilled pike,
whiskered catfish, armoured sturgeon, the white Ghost Koi) × 8 lures ×
4 spots × 4 times of day × 4 rods. Cast with a power charge, read nibbles
vs the true bite, then work the tension band — slack throws the hook, red
snaps the line. Each species fights its own way: leaps, dives, head-shakes,
long runs, sulking dead weight. The day log counts every catch and what the
day was worth; the shop sells lures the lake hasn't memorised yet; the
Memories tab lists every wary fish and exactly which lure it refuses.

## Run it

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080 — hold SPACE to charge, release to cast,
# tap on the BITE, hold/release to keep tension in the green.
# Keys: 1-4 spot, T time, Q/E lure, B shop, L log, M memories, A autopilot.
# ?autopilot=1 plays the whole loop unaided; ?shot=cover|fight|log|night
# renders the staged screenshot scenes.
```

## Structure

- `game/src/data/` — species, lures/rods, spots/times/weather, fish names
- `game/src/sim/` — the memory system, fish school, cast/bite, fight, day log/shop
- `game/src/render/` — sky/water, fish portraiture, angler/line, HUD, panels
- `game/src/feel/` — shake, flash, vignette; `autopilot.js` plays cold
- `main.ts` — copies `game/` + `screenshots/` to `/output`, writes the dossier

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
