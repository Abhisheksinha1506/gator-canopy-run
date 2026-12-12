# Content Catalog (from real source)

## Sprites (GFX.H datafile indexes)

- GATOR — logo creature
- BKG — 640×200 parallax jungle background (drawn twice)
- FNT_MARKER — marker font for text
- GIRL — Fern, the goal sprite
- HAND — menu cursor hand
- HERO + HEROa01–05 + HEROb01–05 — player sprites: 5-frame
  animation sets × 2 directions (a/b = facing)
- TILE000–014 — 15 tile graphics
- TITLE, SHLOGO — title screen / studio logo

## Audio (SOUND.H)

- M_LEVEL — in-game MIDI
- M_TITLE — title/intro MIDI
- BEL on exit (README rule-o-matic)

## Level format (LEVEL.C)

- `map[128][128]` cells; each cell: `tile[2]` (two layers) +
  `type` byte.
- `get_type(tile)`: ids 1–3 → solid (type 1), else 0.
- `info` struct: startx/y, gx/gy goal, width/height (cells),
  name[40], width_c/height_c (pixels).
- `test.map` binary: raw map + info structs.

## Player fields (PLAYER.C)

x, y, dir, xf, yf, jump, image, anim_count, spot[2], alive,
lives, energy — of which lives/energy are unused (unfinished).

## Menu (MOSS.C menu())

TILE003–005 random jungle backdrop, TITLE + GATOR sprites,
three options, HAND cursor, up/down + ENTER.

## Command line (main())

`-h`/`--help` help screen; `-nointro` skips intro.
