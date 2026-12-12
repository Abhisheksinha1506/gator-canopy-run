/* Gator Canopy Run — data tables.
   Recovered verbatim from Johan Peitz's 1999 C source (MOSS.C,
   PLAYER.C, LEVEL.C, MAPED.C, README.TXT, GFX.H, COMPTIME.H):
   - 320x200 VGA, 8bpp, Allegro 3.x, compiled 1999-11-29 00:53
   - tile map 128x128 cells of 24x20 px, two draw layers
   - solid tiles: tile id 1..3 (get_type); others walk-through
   - player hitbox probes: feet y+4 (x and x+8), body y-8,
     head y-20, horizontal x-1 / x+9
   - keys: P1 arrows + RCTRL jump (+ALTGR action, unused);
     P2 WASD + F jump (+G action, unused); PAUSE, ESC, PRTSCR
   - menu: 1 PLAYER GAME / 2 PLAYER GAME / EXIT, hand cursor
   - goal: reach girl (Fern) at gx,gy -> epilogue
   - easter egg: "XXIX" (29) roman numerals in secret cave,
     bottom-right of the level
   Invented: all art, the jungle level layout, texts styling. */
(function () {
  const GF = (window.GF = window.GF || {});
  GF.DATA = {
    title: "Gator Canopy Run",
    version: "0.1a",
    author: "Johan Peitz",
    year: 1999,
    screen: { w: 320, h: 200, tileW: 24, tileH: 20 },
    mapSize: { w: 128, h: 128 },
    physics: {
      speed: 2,          // xf = ±2 px per 20Hz tick
      jumpVel: -20,      // yf initial
      gravity: 1,        // yf++ per tick while airborne
      yScale: 4,         // y += yf >> 2
      tickHz: 20,
    },
    keys: {
      p1: { left: "ArrowLeft", right: "ArrowRight", up: "ArrowUp", down: "ArrowDown",
            jump: "ControlRight", action: "AltRight" },
      p2: { left: "KeyA", right: "KeyD", up: "KeyW", down: "KeyS",
            jump: "KeyF", action: "KeyG" },
      pause: "Pause", quit: "Escape", shot: "PrintScreen",
    },
    // Tile legend for the authored level:
    //  '#' solid ground (tile 1), '=' solid platform (tile 2),
    //  '~' water/sand deco (non-solid fg, tile 3+), '.' empty,
    //  'S' player start, 'L' Fern goal, 'X' secret-cave marker,
    //  'T' tree trunk deco.
    texts: {
      title: "Gator Canopy Run",
      presents: "an uncomplete entry known as",
      menu: ["1 PLAYER GAME", "2 PLAYER GAME", "EXIT"],
      congrats: ["Congratulations!", "You completed", "the demo!", "Thanks for playing."],
      paused: "GAME PAUSED",
      help: "Press Enter to start",
    },
  };
  if (typeof module !== "undefined" && module.exports) module.exports = GF.DATA;
})();
