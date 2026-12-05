# blackout-desk

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ahmadfdn/blackout-desk/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ahmadfdn/blackout-desk/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**BLACKOUT — The Censor's Desk** is an original, 100% static & offline limited-stroke letter-redaction word game built for make.fun's *Build a Word Game People Want to Play* bounty. Instead of adding or guessing letters, drag thick India-ink blackout bars across unwanted letters in a 1950s telegraph dispatch so the surviving letters bridge across word boundaries into the secret answer within a strict **Ink Bar Par**.

## Highlights
- **1950s Censor's Desk Atmosphere (`game/src/deskScene.js`, `game/src/renderer.js`)**: Procedural walnut desk & stitched green leather blotter with brass corner guards, glowing emerald banker's lamp beam with drifting dust motes, resting chisel-tip censor marker, crimson ink pad, warm paper bleed-through, and gold `PAR SEAL` rubber stamps.
- **Fresh Limited-Stroke Redaction Wordplay (`game/src/redaction.js`, `game/src/state.js`)**: Adjacent ink strokes automatically fuse into one continuous bar, dragging shows a live surviving-letter preview, carving alternate valid English words logs **+150 Ghost Word** bonuses, consecutive Par clears build a **Par Streak**, and an exact DP solver powers diegetic green proofreader hints.
- **3 Curated Shifts + Seeded Daily Wire (`game/src/puzzles.js`, `game/src/dailyWire.js`, `game/src/dictionary.js`)**: 18 handcrafted noir dispatches plus a deterministic offline Daily Wire generator verified by the DP Par solver.
- **Zero-Dependency Analog Desk Foley (`game/src/audio.js`, `game/src/input.js`)**: Procedural WebAudio felt-tip strokes, bar lifts, pencil hints, paper flips, and rubber-stamp thuds with full mouse + keyboard controls.

## Run it

```sh
node serve.ts
# Open http://127.0.0.1:4173/ in desktop Chrome (Drag to blackout · Click bar to lift · Arrows + Space/Enter · Z Undo · R Clear · H Hint · ? Briefing)

# Package canonical dossier.json (Node 22)
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=h4pe603x&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
