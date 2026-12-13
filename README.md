# LANTERN TIDE

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Gading123-alt/the-line-remembers-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Gading123-alt/the-line-remembers-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Burn the oil that lights the water.** One resource, three jobs: lamp oil
is your light radius on the lake, the brightness that draws rare fish, and
the clock that ends the night. 120 nights, 36 species, 24 lures, 18 spots,
9 keepers who remember every fish you release — mercy raises every price
up to +35% and refills your oil. Tension-band fights, a visible light pool
that shrinks as oil burns, and an autopilot that plays whole nights by
itself (cold play); click or press Space to take over.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
python3 -m http.server -d game 8080                   # then open localhost:8080
```

Modules: `game/src/data.js` (species/lures/spots/keepers), `state.js`
(oil economy + tension fights), `render.js` (lake, spots, species codex),
`audio.js` (procedural water/bell), `main.js` (input + loop).

---
<sub>Entered on [make.fun](https://make.fun/bounty/best-fishing-game-20261213-1200)</sub>
