# Gator Canopy Run — Overview

It is a jump'n'run where one or two players guide gators through a half-jungle to find "the beautiful Fern".

## The game (from source)

- 320×200 VGA, 8bpp, Allegro 3.x, ~10 hours of dev time.
- Menu: 1 PLAYER GAME / 2 PLAYER GAME / EXIT with animated hand
  cursor; intro cards ("Johan Peitz in association with …
  presents an uncomplete entry known as").
- Controls: P1 arrows + R-CTRL jump; P2 WASD + F jump; PAUSE,
  ESC quit, PRTSCR screenshot. Two "action" keys defined but
  unused — the game is unfinished.
- Goal: reach the girl sprite (Fern) at the map's gx,gy cell →
  epilogue "Congratulations! You completed the demo! Thanks for
  playing."
- Easter egg: "XXIX" (29) in roman numerals inscribed in a secret
  cave at the bottom-right of the level.
- `lives`/`energy` fields exist in the player struct but are
  never used — no death, no fail state.
- Custom level editor (MAPED.C) edits `test.map` (absent here).
