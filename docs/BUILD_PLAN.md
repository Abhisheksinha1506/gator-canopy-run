# Build Plan — Gator Canopy Run

## Architecture

Vanilla JS static site, zero dependencies, pixel canvas.

- `js/data.js` — screen/physics/key constants + texts (from source)
- `js/sim.js` — faithful port of MOSS.C play() physics at 20Hz
- `js/render.js` — parallax jungle, tiles, sprites, all screens
- `js/game.js` — keyboard shell
- `tests/smoke.js` — headless Node test

## Fidelity notes

- Physics probes/order ported line-verify from MOSS.C.
- Menu/intro/epilogue flow matches source.
- Level/art/audio invented (datafiles absent); XXIX cave easter
  egg included per README.

## Verification

`node game/tests/smoke.js` — screens, physics, goal, pit,
escapes, stability.
