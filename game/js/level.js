/* Gator Canopy Run — authored jungle level.
   Original test.map is absent; this level is invented but follows
   the recovered format: 24x20 px cells, solid tiles = ids 1-3,
   two draw layers (bg terrain + fg deco), goal = Fern.
   Verified against recovered physics: jump apex ~52px (~2.6
   cells), so all climbs are <=2 cells. Layout: left-to-right
   jungle trek over two pits, an elevated walkway, a goal
   plateau, and a hidden cave at bottom-right containing "XXIX"
   (the README's roman-numeral easter egg). */
(function () {
  const GF = (window.GF = window.GF || {});
  const W = 96, H = 44;
  const rows = [];
  for (let y = 0; y < H; y++) rows.push(new Array(W).fill("."));
  const set = (x, y, c) => { if (x >= 0 && x < W && y >= 0 && y < H) rows[y][x] = c; };
  const hline = (x0, x1, y, c) => { for (let x = x0; x <= x1; x++) set(x, y, c); };
  const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c); };

  // border walls
  for (let y = 0; y < H; y++) { set(0, y, "#"); set(W - 1, y, "#"); }
  for (let x = 0; x < W; x++) set(x, H - 1, "#");

  // ---- ground: solid rows 30-32, x1-94, with two 3-wide shallows ----
  // Original had no death/lives logic — pits must be escapable.
  // 1-cell-deep water trenches (non-solid '~' surface, solid row31 floor)
  // are always jump-out-able with the recovered ~52px jump apex.
  for (const px of [23, 24, 25, 59, 60, 61]) {
    set(px, 30, "~"); set(px, 31, "#"); set(px, 32, "#"); // water surface + floor
  }
  hline(1, 22, 30, "#"); hline(1, 22, 31, "#"); hline(1, 22, 32, "#");
  hline(26, 58, 30, "#"); hline(26, 58, 31, "#"); hline(26, 58, 32, "#");
  hline(62, 94, 30, "#"); hline(62, 94, 31, "#"); hline(62, 94, 32, "#");

  // ---- elevated walkway: solid row 28, x41-79 (stand cell 27) ----
  hline(41, 79, 28, "#");
  // support pillars down to ground for looks
  for (const px of [44, 52, 60, 68, 76]) hline(px, px, 29, "#");

  // ---- goal plateau: solid rows 27-32, x80-94 (stand cell 26) ----
  hline(80, 94, 27, "#"); hline(80, 94, 28, "#"); hline(80, 94, 29, "#");
  hline(80, 94, 30, "#"); hline(80, 94, 31, "#"); hline(80, 94, 32, "#");
  // shaft hole x89-90 through plateau and down to cave
  for (let y = 27; y <= 35; y++) { set(89, y, "."); set(90, y, "."); }

  // ---- secret cave bottom-right ----
  // shell x86-94 y36-42; interior x87-93 y37-41; roof opening x89-90 y36
  rect(86, 36, 94, 42, "#");
  rect(87, 37, 93, 41, ".");
  set(89, 36, "."); set(90, 36, "."); // roof hole under shaft
  // XXIX markers on interior back wall (row 37, x90-93)
  set(90, 37, "X"); set(91, 37, "X"); set(92, 37, "X"); set(93, 37, "X");

  // ---- tree deco on ground surface (fg layer, non-solid) ----
  for (const tx of [5, 9, 14, 19, 31, 36, 48, 55, 66, 72, 84, 91]) set(tx, 29, "T");

  const goal = { x: 82, y: 26 };   // Fern on plateau (stand cell 26)
  const start = { x: 3, y: 29 };

  const map = [];
  for (let x = 0; x < 128; x++) {
    map[x] = [];
    for (let y = 0; y < 128; y++) {
      const c = (x < W && y < H) ? rows[y][x] : "#";
      const cell = { tile: [0, 0], type: 0 };
      if (c === "#") { cell.tile[0] = 1; cell.type = 1; }
      else if (c === "~") { cell.tile[1] = 4; cell.type = 0; }
      else if (c === "T") { cell.tile[1] = 5; cell.type = 0; }
      else if (c === "X") { cell.tile[1] = 6; cell.type = 0; }
      map[x][y] = cell;
    }
  }

  GF.LEVEL = {
    map, w: W, h: H,
    info: {
      startx: start.x, starty: start.y,
      gx: goal.x, gy: goal.y,
      width: W, height: H, name: "halfjungel",
      width_c: W * 24, height_c: H * 20,
    },
    spawn: { x: start.x * 24 + 4, y: start.y * 20 + 15 },
  };
  if (typeof module !== "undefined" && module.exports) module.exports = GF.LEVEL;
})();
