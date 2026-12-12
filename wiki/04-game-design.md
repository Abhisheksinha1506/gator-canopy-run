# Game Design

## mechanics (verbatim from MOSS.C play())

- Fixed 20Hz logic tick (`install_int(game_counter,20)`).
- Per player per tick:
  - `xf = 0`; left → `xf=-2,dir=0`; right → `xf=+2,dir=1`;
    `x += xf`.
  - Wall probes: `is_ground(x-1,y+4)`, `(x+9,y+4)`,
    `(x-1,y-8)`, `(x+9,y-8)`, `(x-1,y-20)`, `(x+9,y-20)` —
    any hit reverts x.
  - Jump: key && !jump → `yf=-20, jump=1`. Release while
    `yf<0` → `yf >>= 1` (variable jump height).
  - Ledge: if neither foot probe `(x,y+4)`/`(x+8,y+4)` is
    ground → `jump=1` (started falling).
  - `if (jump) yf++`; `y += yf >> 2` (quarter-pixel vertical).
  - Head probes `(x-1,y-20)`/`(x+9,y-20)` → revert y, `yf=0`.
  - Landing: foot probes grounded → `jump=0, yf=0`, then pop
    up while feet inside ground.
  - Goal: `x/24 == gx && y/20 == gy` → done.
- Camera follows player 1 only (`player[0]`), even in 2P.
- No split screen, no lives, no enemies, no items — pure
  exploration platformer.

## The

- Faithful port of the physics in `sim.js` (same probes, same
  integer-ish math via `>>`).
- Authored jungle level `level.js`: ground with two 1-deep water
  trenches (original had no death so pits must be escapable),
  an elevated walkway, goal plateau, hidden cave with "XXIX".
- Procedural jungle parallax background, canvas-drawn gator
  and Fern sprites (original gfx.dat absent).

## What was invented

Everything visual and the entire level — `test.map`, `gfx.dat`,
`sound.dat` are absent. The XXIX cave honors the README easter
egg.
