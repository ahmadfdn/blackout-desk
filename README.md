# blackout-desk

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ahmadfdn/blackout-desk/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ahmadfdn/blackout-desk/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**BLACKOUT — The Censor's Desk** is an original, 100% static & offline limited-stroke letter-redaction word game built for make.fun's *Build a Word Game People Want to Play* bounty. Instead of adding or guessing letters, drag thick India-ink blackout bars across unwanted letters in a 1950s telegraph dispatch so the surviving letters bridge across word boundaries into the secret answer within a strict **Ink Bar Par**.

## Highlights
- **Fresh Limited-Stroke Redaction Wordplay (`game/src/redaction.js`)**: Adjacent or overlapping ink strokes automatically merge into one continuous blackout bar; exact DP optimal-bar solver verifies every Par and powers diegetic green proofreader hints.
- **18 Handcrafted Noir Dispatches (`game/src/puzzles.js`, `game/src/dictionary.js`)**: 3 curated shifts × 6 telegram cases with built-in offline English dictionary validation for alternate carved words.
- **Tactile Editorial Desk UI (`game/src/renderer.js`, `game/src/input.js`, `game/src/audio.js`)**: Warm letterpress cream paper, subtle ghost bleed-through under matte ink bars, live surviving-letter extraction tiles, gold `PAR SEAL` rubber stamps, full mouse + keyboard play, and procedural WebAudio analog desk foley.

## Run it

```sh
node serve.ts
# Open http://127.0.0.1:4173/ in desktop Chrome (Drag to blackout · Click bar to lift · Arrows + Space/Enter · Z Undo · R Clear · H Hint · ? Briefing)

# Package canonical dossier.json (Node 22)
MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=h4pe603x&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
