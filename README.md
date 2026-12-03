# BLACKOUT — The Censor's Desk

An original limited-stroke letter-redaction word game built for make.fun's **Build a Word Game People Want to Play** bounty.

## The Wordplay Twist

Instead of adding or guessing letters, you **carve a hidden word out of a real telegram dispatch** by dragging thick black India ink bars across unwanted letters.

- You only have a strict budget of **disjoint blackout bars** (`Par` to `Par + 1`).
- Adjacent or overlapping strokes **automatically fuse** into one continuous bar.
- Spaces are ignored in the extracted message, so hidden words bridge cleanly across word boundaries (for example: `SIL`~~`ENT WOL`~~`VE`~~`S ROAM IN WINTE`~~`R` → **`SILVER`** in 2 bars).
- Beat **Par** on each case to earn a **Gold Par Seal (★)**.

## Controls

- **Mouse:** Drag across letters to paint a blackout bar · Click (or right-click) any black bar to lift it
- **Keyboard:** `←` / `→` move cursor · `Space` anchor / slash (or lift) · `Enter` slash or advance · `Z` / `Backspace` undo · `R` clear ink · `H` pencil hint · `?` briefing · `M` mute audio

## Run Locally

```sh
node serve.ts
```

Then open `http://127.0.0.1:4173/` in desktop Chrome. Runs 100% offline with zero build step and zero network requests.

## Package Dossier

```sh
MAKEFUN_OUTPUT_DIR=./output node main.ts
```
