# AI & Behavior

## What the source shows

There is no AI in Gator Canopy Run — it is a single-screen
exploration platformer with no enemies, NPCs, or computer
opponents. Player-vs-player is same-keyboard local co-op
(shared screen, camera on P1 only).

## Animation state ()

- `image` cycles 1→5 while moving (4-tick `anim_count`), resets
  to 1 when idle; `dir` flips sprite horizontally.
- `jump` flag doubles as airborne state; `yf` is sub-pixel
  vertical velocity in quarter-pixels.
