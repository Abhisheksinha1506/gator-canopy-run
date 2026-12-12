/* Headless smoke test — Gator Canopy Run (faithful physics port). */
global.window = {};
require("../js/data.js");
require("../js/level.js");
require("../js/sim.js");
const SIM = global.window.GF.SIM;
const GF = global.window.GF;
const DT = 1 / 60;
let pass = 0, fail = 0;
function ok(n, c) { if (c) { pass++; console.log("  ok -", n); } else { fail++; console.log("  FAIL -", n); } }
function step(s, inp, n) { for (let i = 0; i < (n || 1); i++) SIM.step(s, inp, DT); }
function ticks(s, inp, n) { for (let i = 0; i < (n || 1); i++) SIM.step(s, inp, 1 / 20); }

console.log("gator-canopy-run smoke test");

const s = SIM.newGame();
ok("boots on intro", s.screen === "intro");
step(s, { skip: true });
ok("intro skips to menu", s.screen === "menu");

// menu nav + select 1P
step(s, { down: true }); step(s, { up: true });
ok("menu pos clamps", s.menuPos === 0);
step(s, { select: 0 });
ok("1P game starts", s.screen === "play" && s.players === 1 && s.player[0].alive);

const p = s.player[0];
const x0 = p.x, y0 = p.y;
// settle onto ground
ticks(s, {}, 30);
ok("player lands on ground", Math.abs(p.y - 595) < 30);

// walk right
const wx = p.x;
ticks(s, { p: [{ right: true }, {}] }, 60);
ok("walk moves player", p.x > wx + 50);

// jump: hold long enough to catch a grounded tick, rises then lands
const jy = p.y;
let peak = p.y;
for (let i = 0; i < 90; i++) {
  ticks(s, { p: [{ jump: i < 40 }, {}] }, 1);
  peak = Math.min(peak, p.y);
}
ok("jump rises and lands", peak < jy - 10 && Math.abs(p.y - jy) < 40);

// 2P start
const s2 = SIM.newGame();
step(s2, { skip: true });
step(s2, { down: true });
step(s2, { select: 1 });
ok("2P game starts", s2.screen === "play" && s2.players === 2 && s2.player[1] !== null);

// goal: teleport player onto goal cell -> epilogue
const s3 = SIM.newGame();
step(s3, { skip: true });
step(s3, { select: 0 });
const p3 = s3.player[0];
p3.x = 82 * 24 + 4; p3.y = 26 * 20 + 10;
ticks(s3, {}, 5);
ok("reaching Fern -> epilogue", s3.screen === "epilogue" || s3.done === 1);

// epilogue completes -> over -> menu
step(s3, {}, 60 * 8);
ok("epilogue finishes to over/menu", ["over", "menu"].includes(s3.screen));

// pit fall: teleport into pit1, lands on pit floor
const s4 = SIM.newGame();
step(s4, { skip: true }); step(s4, { select: 0 });
const p4 = s4.player[0];
p4.x = 24 * 24 + 4; p4.y = 29 * 20;
ticks(s4, {}, 120);
ok("pit has floor (no fall-through)", p4.y > 590 && p4.y < 700);

// ESC quit path
const s5 = SIM.newGame();
step(s5, { skip: true }); step(s5, { select: 0 });
step(s5, { quit: true });
ok("ESC quits to over", s5.screen === "over");

// long-run stability on full level traversal attempt
const s6 = SIM.newGame();
step(s6, { skip: true }); step(s6, { select: 0 });
const p6 = s6.player[0];
let guard = 0;
try {
  while (s6.screen === "play" && guard++ < 20000) {
    ticks(s6, { p: [{ right: p6.x < 82 * 24, jump: Math.random() < 0.05 }, {}] }, 1);
  }
  ok("long traversal stable (no crash)", true);
} catch (e) { ok("long traversal stable (no crash): " + e.message, false); }

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
