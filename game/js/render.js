/* Gator Canopy Run — canvas renderer.
   Full-window jungle side view: layered forest, grassy earth, log bridge,
   flooded hollows, hidden cave, two gator heroes, menu, intro and epilogue. */
(function () {
  const GF = (window.GF = window.GF || {});
  const DATA = GF.DATA, LEVEL = GF.LEVEL;
  const T = DATA.screen, W = T.w, H = T.h, TW = T.tileW, TH = T.tileH;
  const FONT = "'Arial Rounded MT Bold','Trebuchet MS',sans-serif", INK = "#16261c";
  const SURFACE = 30 * TH;                    // top of the jungle floor
  const BRIDGE = { row: 28, x0: 41, x1: 79 }; // level cells drawn as a log walkway
  const CAVE = { x0: 87, y0: 37, x1: 93, y1: 41 };
  const MENU = ["One player", "Two players", "Quit"];
  const MOSS = { a: "#6cc644", b: "#3f9436", belly: "#f4e6a0", scarf: "#f2503c" };
  const PAL = { a: "#f0a03a", b: "#c4682a", belly: "#fff0b8", scarf: "#3a8ae0" };
  const FERN = { a: "#8ad870", b: "#56a858", belly: "#fff2c0", scarf: "#ff7ab0", bow: true };
  const say = (c, str, x, y, o) => FX.text(c, str, x, y, Object.assign({ font: FONT, line: INK, width: 2.2 }, o));
  let run = null, cam = { x: 0, y: 0 };

  // ---------- backdrop ----------
  function canopy(g, w, seed, y, r, c, trunk) {
    for (let i = 0; i < w / 46; i++) {
      const x = i * 46 + FX.rnd(seed + i) * 20, tw = 5 + FX.rnd(seed + i * 3) * 7;
      g.fillStyle = trunk; g.beginPath(); g.moveTo(x - tw * 0.5, 0); g.lineTo(x + tw * 0.5, 0); g.lineTo(x + tw * 0.6, 180); g.lineTo(x + tw * 1.6, 220); g.lineTo(x - tw * 1.6, 220); g.lineTo(x - tw * 0.6, 180); g.fill();
    }
    // leaf clumps are painted twice so the strip repeats without a seam
    for (let i = 0; i < w / 16; i++) for (const o of [0, w, -w]) {
      const x = i * 16 + o, yy = y + FX.rnd(seed + i * 7) * 22, rr = r * (0.7 + FX.rnd(seed + i * 5) * 0.5);
      FX.disc(g, x, yy, rr, rr * 0.8); g.fillStyle = c[i % c.length]; g.fill();
    }
    g.fillStyle = c[0]; g.fillRect(0, -10, w, y + 8);
    for (let i = 0; i < w / 14; i++) { const x = i * 14, h = 8 + FX.rnd(seed + i * 11) * 16; g.fillStyle = c[i % c.length]; FX.poly(g, [x - 10, 222, x, 200 - h, x + 12, 222]); g.fill(); }
  }
  function strip(ctx, v, key, shift, dy, paint) {
    const w = 460, c = FX.layer(key, w, 230, paint);
    for (let x = v.x - 12 - (((shift % w) + w) % w); x < v.x + v.w + 12; x += w) ctx.drawImage(c, x, v.y + v.h - 218 + dy, w + 0.5, 230);
  }
  function forest(ctx, v, x, dy) {
    const t = v.t;
    ctx.fillStyle = FX.fade(ctx, 0, v.y, 0, v.y + v.h, ["#2f9aa0", "#8ad6a8", "#fbe9a0", "#e8c870"]); ctx.fillRect(v.x - 12, v.y - 12, v.w + 24, v.h + 24);
    const sx = v.x + v.w * 0.68; FX.glow(ctx, sx, v.y + 52, 130, "#fff2b0", 0.9); FX.disc(ctx, sx, v.y + 52, 15); ctx.fillStyle = "#fffbe0"; ctx.fill();
    strip(ctx, v, "far", x * 0.12, dy * 0.15, (g, w) => canopy(g, w, 3, 12, 22, ["#6cbf98", "#7ccba0", "#5fb490"], "#62ae92"));
    strip(ctx, v, "mid", x * 0.28, dy * 0.3, (g, w) => canopy(g, w, 40, 6, 24, ["#3a9470", "#46a478", "#308664"], "#2f7c64"));
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.13 + Math.sin(t * 0.5) * 0.03; ctx.fillStyle = "#fff0a0";
    for (let i = 0; i < 5; i++) { const a = sx - 90 - i * 46; FX.poly(ctx, [sx - 24 + i * 12, v.y - 12, sx - 8 + i * 12, v.y - 12, a + 46, v.y + v.h, a, v.y + v.h]); ctx.fill(); }
    ctx.restore();
    strip(ctx, v, "near", x * 0.5, dy * 0.5, (g, w) => canopy(g, w, 90, -4, 20, ["#1f6a4c", "#277a52", "#185c44"], "#1c5646"));
    for (let i = 0; i < 16; i++) { const fx = v.x + ((FX.rnd(i) * v.w + Math.sin(t * 0.4 + i) * 20 - x * 0.4) % v.w + v.w) % v.w, fy = v.y + v.h * (0.3 + FX.rnd(i + 30) * 0.6) + Math.sin(t * 0.9 + i * 2) * 8; FX.glow(ctx, fx, fy, 5, "#fff6a0", 0.5 + Math.sin(t * 3 + i) * 0.4); }
  }

  // ---------- level ----------
  const cell = (x, y) => x < 0 || y < 0 || x >= 128 || y >= 128 ? null : LEVEL.map[x][y];
  const solid = (x, y) => { const c = cell(x, y); return !c || c.type !== 0; };
  const isBridge = (x, y) => x >= BRIDGE.x0 && x <= BRIDGE.x1 && (y === BRIDGE.row || y === BRIDGE.row + 1);
  function earth(ctx, x, y) {
    const px = x * TW, py = y * TH, up = !solid(x, y - 1), dn = !solid(x, y + 1), l = !solid(x - 1, y), r = !solid(x + 1, y);
    ctx.fillStyle = y % 2 ? "#85502c" : "#8c5630"; ctx.fillRect(px - 0.3, py - 0.3, TW + 0.6, TH + 0.6);
    for (let i = 0; i < 3; i++) { const q = FX.rnd(x * 13 + y * 7 + i * 31), z = FX.rnd(x * 5 + y * 17 + i * 11); FX.disc(ctx, px + 3 + q * 18, py + 5 + z * 12, 1.4 + q * 1.8, 1 + z); ctx.fillStyle = i ? "#6c3f24" : "#b07a48"; ctx.fill(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.beginPath();
    if (l) { ctx.fillStyle = "rgba(255,220,150,.18)"; ctx.fillRect(px, py, 3, TH); ctx.moveTo(px, py); ctx.lineTo(px, py + TH); }
    if (r) { ctx.fillStyle = "rgba(30,10,20,.28)"; ctx.fillRect(px + TW - 4, py, 4, TH); ctx.moveTo(px + TW, py); ctx.lineTo(px + TW, py + TH); }
    if (dn) { ctx.fillStyle = "rgba(30,10,20,.3)"; ctx.fillRect(px, py + TH - 5, TW, 5); ctx.moveTo(px, py + TH); ctx.lineTo(px + TW, py + TH); }
    ctx.stroke();
    if (up && y < 35 && cell(x, y - 1).tile[1] !== 4) {
      ctx.beginPath(); ctx.moveTo(px - (l ? 2 : 0), py - 1); ctx.lineTo(px + TW + (r ? 2 : 0), py - 1);
      for (let i = 4; i >= 0; i--) { const gx = px + i * 6 + (i === 4 && r ? 2 : 0) - (i === 0 && l ? 2 : 0); ctx.lineTo(gx, py + (i % 2 ? 5 : 8 + FX.rnd(x + i) * 2)); }
      ctx.closePath(); FX.ink(ctx, "#4ea63c", 1.4, INK); ctx.fillStyle = "#8edc54"; ctx.fillRect(px - (l ? 1.5 : 0.2), py - 0.6, TW + (l ? 1.5 : 0.4) + (r ? 1.5 : 0), 2.6);
      ctx.strokeStyle = "#8edc54"; ctx.lineWidth = 1.1; ctx.beginPath(); for (let i = 0; i < 4; i++) { const gx = px + 3 + i * 6, s = Math.sin(FX.view.t * 1.6 + gx * 0.2) * 1.1; ctx.moveTo(gx, py); ctx.lineTo(gx + s - 1, py - 2.5 - FX.rnd(x * 4 + i) * 3); } ctx.stroke();
      const f = FX.rnd(x * 9 + y); if (f > 0.72) { const fx = px + 12, c = ["#ff7ab0", "#ffe27a", "#fff"][x % 3]; ctx.strokeStyle = "#2f7a34"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(fx, py); ctx.lineTo(fx, py - 6); ctx.stroke(); for (let i = 0; i < 5; i++) { const a = i / 5 * FX.TAU; FX.disc(ctx, fx + Math.cos(a) * 1.9, py - 7 + Math.sin(a) * 1.9, 1.3); ctx.fillStyle = c; ctx.fill(); } FX.disc(ctx, fx, py - 7, 1.1); ctx.fillStyle = "#f09a2a"; ctx.fill(); }
    }
  }
  function bridge(ctx, x, y) {
    const px = x * TW, py = y * TH;
    if (y === BRIDGE.row + 1) { FX.box(ctx, px + 6, py - 2, 12, TH + 4, 2); FX.ink(ctx, "#8a5a30", 1.4, INK); ctx.fillStyle = "rgba(255,220,150,.3)"; ctx.fillRect(px + 8, py, 2.4, TH); ctx.strokeStyle = "#e0c890"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + 6, py + 5); ctx.lineTo(px + 18, py + 8); ctx.moveTo(px + 6, py + 9); ctx.lineTo(px + 18, py + 12); ctx.stroke(); return; }
    FX.box(ctx, px, py + 9, TW, 9, 2); FX.ink(ctx, "#6e4526", 1.2, INK);
    for (let i = 0; i < 3; i++) { FX.box(ctx, px + i * 8 + 0.4, py + FX.rnd(x * 3 + i) * 0.8, 7.2, 12, 1.6); FX.ink(ctx, ["#c08a4e", "#b27c42", "#cc9858"][(x + i) % 3], 1.2, INK); ctx.fillStyle = "rgba(255,240,190,.4)"; ctx.fillRect(px + i * 8 + 1.6, py + 1.6, 4.8, 1.4); }
    if (x % 5 === 1) { ctx.strokeStyle = "#4ea63c"; ctx.lineWidth = 1.6; const s = Math.sin(FX.view.t + x) * 1.5; ctx.beginPath(); ctx.moveTo(px + 8, py + 17); ctx.quadraticCurveTo(px + 8 + s, py + 24, px + 7 + s, py + 30); ctx.stroke(); FX.disc(ctx, px + 7 + s, py + 30, 2.4, 1.5); ctx.fillStyle = "#8edc54"; ctx.fill(); }
  }
  function tree(ctx, px, py, n) {
    const x = px + 12, b = py + TH, s = Math.sin(FX.view.t * 0.8 + n) * 1.6, h = 58 + FX.rnd(n) * 16;
    ctx.beginPath(); ctx.moveTo(x - 8, b); ctx.quadraticCurveTo(x - 4, b - 6, x - 3.4, b - h * 0.6); ctx.lineTo(x - 2 + s * 0.5, b - h); ctx.lineTo(x + 3 + s * 0.5, b - h); ctx.lineTo(x + 3.6, b - h * 0.6); ctx.quadraticCurveTo(x + 5, b - 6, x + 9, b); ctx.closePath(); FX.ink(ctx, FX.fade(ctx, x - 5, 0, x + 5, 0, ["#a06a3a", "#6a4024"]), 1.5, INK);
    ctx.strokeStyle = "rgba(40,20,10,.4)"; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 1; i < 6; i++) { const y = b - i * h / 6.4; ctx.moveTo(x - 3, y); ctx.quadraticCurveTo(x, y + 2, x + 3, y); } ctx.stroke();
    for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.02 + i * 0.16), L = 27 + (i % 2) * 5, tx = x + s + Math.cos(a) * L, ty = b - h + Math.sin(a) * L * 0.55 + 11, mx = x + s + Math.cos(a) * L * 0.5, my = b - h + Math.sin(a) * L * 0.8 - 5; ctx.beginPath(); ctx.moveTo(x + s * 0.5, b - h + 2); ctx.quadraticCurveTo(mx, my - 5, tx, ty); ctx.quadraticCurveTo(mx, my + 6, x + s * 0.5, b - h + 2); FX.ink(ctx, ["#3f9e42", "#58b84a", "#2f8a3e"][i % 3], 1.3, INK); }
    for (const k of [-3, 3]) { FX.disc(ctx, x + k + s * 0.5, b - h + 4, 2.8); FX.ink(ctx, "#8a5228", 1.2, INK); }
  }
  function level(ctx, v) {
    const L = cam.x + v.x, R = L + v.w, top = cam.y + v.y, bot = top + v.h, x0 = Math.floor(L / TW) - 2, x1 = Math.ceil(R / TW) + 2, y0 = Math.max(0, Math.floor(top / TH) - 1), y1 = Math.ceil(bot / TH) + 3;
    // rock wall behind everything below the jungle floor, and behind the shaft
    if (bot > SURFACE) { const g = FX.fade(ctx, 0, SURFACE, 0, SURFACE + 260, ["#4a2f3a", "#2c2038", "#1c1830"]); ctx.fillStyle = g; ctx.fillRect(L - 12, SURFACE + 7, v.w + 24, bot - SURFACE + 5); ctx.fillRect(81 * TW, 27 * TH + 2, 13 * TW, 4 * TH); for (let i = Math.floor(L / 34) - 1; i < R / 34 + 1; i++) for (let j = 0; j < 9; j++) { const q = FX.rnd(i * 7 + j * 19); FX.disc(ctx, i * 34 + q * 20, SURFACE + 12 + j * 30 + q * 12, 8 + q * 7, 5 + q * 4); ctx.fillStyle = "rgba(255,200,220,.05)"; ctx.fill(); } }
    if (bot > CAVE.y0 * TH) { const cx = (CAVE.x0 + 3.5) * TW, cy = (CAVE.y0 + 2.6) * TH; FX.glow(ctx, cx, cy, 110, "#4ad8c8", 0.5); for (let i = 0; i < 6; i++) { const x = CAVE.x0 * TW + 12 + i * 27, y = (CAVE.y1 + 1) * TH, h = 9 + FX.rnd(i) * 12; FX.glow(ctx, x, y - h / 2, 18, "#5af0e0", 0.5); FX.poly(ctx, [x - 4, y, x - 1, y - h, x + 3, y - h * 0.8, x + 5, y]); FX.ink(ctx, "#8af8ec", 1.2, INK); } say(ctx, "XXIX", 92 * TW, 38 * TH + 4, { size: 22, color: "#ffe9a0" }); }
    const each = f => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) f(x, y, cell(x, y)); };
    each((x, y, c) => { if (c && c.tile[1] === 5 && x < 80) tree(ctx, x * TW, y * TH, x); });
    each((x, y) => { if (!solid(x, y)) return; if (isBridge(x, y)) bridge(ctx, x, y); else earth(ctx, x, y); });
  }
  function water(ctx, v) {
    const x0 = Math.floor((cam.x + v.x) / TW) - 1, x1 = Math.ceil((cam.x + v.x + v.w) / TW) + 1, y = SURFACE, t = v.t;
    for (let x = x0; x <= x1; x++) { const c = cell(x, 30); if (!c || c.tile[1] !== 4) continue; const px = x * TW, wave = a => y + 5 + Math.sin(a * 0.22 + t * 2.4) * 1.1; ctx.beginPath(); ctx.moveTo(px, y + TH); for (let i = 0; i <= 6; i++) ctx.lineTo(px + i * 4, wave(px + i * 4)); ctx.lineTo(px + TW, y + TH); ctx.closePath(); ctx.fillStyle = FX.fade(ctx, 0, y + 4, 0, y + TH, ["rgba(110,232,224,.82)", "rgba(28,110,160,.86)"]); ctx.fill(); ctx.strokeStyle = "#e0fff8"; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i <= 6; i++) ctx.lineTo(px + i * 4, wave(px + i * 4)); ctx.stroke(); if (x % 2) { const lx = px + 12 + Math.sin(t + x) * 2, ly = wave(lx) + 0.5; FX.disc(ctx, lx, ly, 6, 1.8); FX.ink(ctx, "#5cc04a", 1, INK); if (x === 23 || x === 61) { FX.disc(ctx, lx, ly - 2, 2.6, 2); FX.ink(ctx, "#ff9ac8", 1, INK); } } }
  }

  // ---------- gators ----------
  /** Gator standing on (x, y), about 25 units tall. Options: step (walk phase), air (-1 rising, 1 falling), blink, wave, scale. */
  function gator(ctx, x, y, dir, c, o) {
    const step = o.step === undefined ? null : o.step, sw = step === null ? 0 : Math.sin(step), bob = step === null ? Math.sin(o.t * 2.6) * 0.35 : -Math.abs(Math.cos(step)) * 1.3, air = o.air || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale((dir ? 1 : -1) * (o.scale || 1), o.scale || 1); if (air) ctx.rotate(air * 0.12);
    const leg = (lx, k, col) => { const fx = lx + (air ? -k * 2.4 : k * 4), fy = air ? -1.4 + air : -Math.max(0, k * (step === null ? 0 : Math.cos(step))) * 2.6; ctx.strokeStyle = INK; ctx.lineWidth = 6.2; ctx.beginPath(); ctx.moveTo(lx, -7 + bob); ctx.lineTo(fx, fy - 2); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 3.8; ctx.stroke(); FX.box(ctx, fx - 2.8, fy - 3, 7, 3.4, 1.6); FX.ink(ctx, col, 1.2, INK); };
    const arm = (k, col) => { const up = air ? -4 : 4; ctx.strokeStyle = INK; ctx.lineWidth = 4.8; ctx.beginPath(); ctx.moveTo(0.6, -12.5 + bob); ctx.lineTo(4.4 + k * 3.4, -12.5 + bob + up); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 2.7; ctx.stroke(); };
    // the raised arm goes behind the head so it never hides the face
    const wave = () => { const hx = -8 + Math.sin(o.t * 9) * 1.8; ctx.strokeStyle = INK; ctx.lineWidth = 4.8; ctx.beginPath(); ctx.moveTo(-1.5, -12.5 + bob); ctx.quadraticCurveTo(-8, -14 + bob, hx, -24 + bob); ctx.stroke(); ctx.strokeStyle = c.b; ctx.lineWidth = 2.7; ctx.stroke(); FX.disc(ctx, hx, -24.5 + bob, 2.2); FX.ink(ctx, c.a, 1.1, INK); };
    const tail = Math.sin(o.t * 4) * 1.4 + sw * 1.4; ctx.beginPath(); ctx.moveTo(-2, -11 + bob); ctx.quadraticCurveTo(-9, -8 + bob, -15, -6 + tail - air * 3); ctx.quadraticCurveTo(-9, -2 + bob, -1, -4 + bob); ctx.closePath(); FX.ink(ctx, c.b, 1.3, INK);
    for (let i = 0; i < 3; i++) { const q = i / 3; FX.poly(ctx, [-5 - i * 3, -9.4 + i * 0.8 + bob + tail * q, -6.6 - i * 3, -12 + i + bob + tail * q, -8 - i * 3, -8.4 + i * 0.8 + bob + tail * q]); FX.ink(ctx, "#ffe27a", 0.9, INK); }
    if (o.wave) wave(); else arm(-sw, c.b); leg(-1.8, -sw, c.b); leg(2, sw, c.a);
    ctx.beginPath(); ctx.ellipse(0.4, -10 + bob, 4.9, 6.2, 0.1, 0, FX.TAU); FX.ink(ctx, c.a, 1.3, INK); ctx.beginPath(); ctx.ellipse(2.2, -9.4 + bob, 2.7, 4.6, 0.1, 0, FX.TAU); ctx.fillStyle = c.belly; ctx.fill();
    // head: skull, long snout, eye bump
    const hy = -19 + bob, open = air < 0 || o.wave ? 1.6 : 0; ctx.beginPath(); ctx.moveTo(1, hy + 2.6); ctx.quadraticCurveTo(8, hy + 4.4 + open, 12.6, hy + 2.6 + open); ctx.lineTo(12, hy + 0.8); ctx.lineTo(1, hy); ctx.closePath(); FX.ink(ctx, open ? "#d8485a" : c.belly, 1.2, INK);
    ctx.beginPath(); ctx.moveTo(-4.6, hy + 1); ctx.quadraticCurveTo(-5, hy - 5, 0.4, hy - 5.2); ctx.quadraticCurveTo(4.6, hy - 4.6, 6.4, hy - 2.4); ctx.quadraticCurveTo(10, hy - 3.6, 13, hy - 1.8); ctx.quadraticCurveTo(14.2, hy + 0.6, 12.4, hy + 1.6); ctx.quadraticCurveTo(6, hy + 2.6, 0, hy + 4); ctx.quadraticCurveTo(-4, hy + 4, -4.6, hy + 1); ctx.closePath(); FX.ink(ctx, c.a, 1.3, INK); ctx.fillStyle = "rgba(255,255,210,.35)"; FX.disc(ctx, 0, hy - 3.2, 3, 1.1); ctx.fill();
    ctx.fillStyle = "#fff"; for (const tx of [7, 9.4, 11.6]) { FX.poly(ctx, [tx - 0.8, hy + 1.6, tx, hy + 3.4, tx + 0.8, hy + 1.5]); ctx.fill(); } FX.disc(ctx, 11.8, hy - 1.6, 0.6); ctx.fillStyle = INK; ctx.fill();
    FX.disc(ctx, 2.6, hy - 5, 2.9); FX.ink(ctx, c.a, 1.2, INK); if (o.blink) { ctx.strokeStyle = INK; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(1, hy - 5); ctx.lineTo(4.6, hy - 5); ctx.stroke(); } else { FX.disc(ctx, 3, hy - 5.2, 2); ctx.fillStyle = "#fff"; ctx.fill(); FX.disc(ctx, 3.8, hy - 5.1, 1.1); ctx.fillStyle = INK; ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-4.4, hy + 3.4); ctx.quadraticCurveTo(0, hy + 6.4, 4.4, hy + 3.8); ctx.lineTo(4, hy + 6); ctx.quadraticCurveTo(0, hy + 8, -4.2, hy + 5.6); ctx.closePath(); FX.ink(ctx, c.scarf, 1.1, INK); const fl = Math.sin(o.t * 7) * 1.2 + (step === null ? 2 : 0); FX.poly(ctx, [-3.6, hy + 4, -9, hy + 3 + fl, -8.4, hy + 6.4 + fl, -3.6, hy + 6]); FX.ink(ctx, c.scarf, 1.1, INK);
    if (c.bow) { for (const k of [-1, 1]) { FX.poly(ctx, [-1.6, hy - 6, -1.6 + k * 4.6, hy - 9, -1.6 + k * 4.6, hy - 3.6]); FX.ink(ctx, "#ff7ab0", 1.1, INK); } FX.disc(ctx, -1.6, hy - 6, 1.3); FX.ink(ctx, "#fff", 1, INK); }
    arm(sw, c.a); ctx.restore();
  }
  const blink = (t, n) => (t + n) % 3.4 < 0.13;
  function heart(ctx, x, y, s) { ctx.beginPath(); ctx.moveTo(x, y + s); ctx.bezierCurveTo(x - s * 1.7, y - s * 0.2, x - s * 0.8, y - s * 1.3, x, y - s * 0.4); ctx.bezierCurveTo(x + s * 0.8, y - s * 1.3, x + s * 1.7, y - s * 0.2, x, y + s); FX.ink(ctx, "#ff5a8a", 1.2, INK); }

  /** Draws player i at a smoothed position and adds dust, splashes and landing puffs. */
  function hero(ctx, s, i) {
    const p = s.player[i]; if (!p || !p.alive) return;
    const m = FX.follow(p, 22, 60), t = FX.view.t, moved = m.px === undefined ? 0 : m.x - m.px; m.px = m.x; m.step = (m.step || 0) + Math.abs(moved) * 0.24;
    const gx = m.x + 4, gy = Math.ceil((m.y + 4) * 2) / 2 + 0.5, walking = p.xf !== 0 && !p.jump, wet = !solid(Math.floor(gx / TW), 30) && gy > SURFACE + 8 && gy < SURFACE + TH + 4;
    if (m.jump && !p.jump) FX.burst(7, 26, { x: gx, y: gy, vy: -10, life: 0.4, size: 2, color: wet ? "#c0fff4" : "#d8b888", kind: wet ? "dot" : "smoke", g: wet ? 90 : 0, alpha: 0.6 }); if (!m.jump && p.jump && p.yf < 0) FX.burst(5, 18, { x: gx, y: gy, life: 0.35, size: 2, color: "#d8b888", kind: "smoke", alpha: 0.6 }); m.jump = p.jump;
    if (walking && Math.random() < FX.view.dt * 9) FX.emit({ x: gx - (p.dir ? 4 : -4), y: gy - 1, vx: p.dir ? -12 : 12, vy: -8, life: 0.4, size: 1.6, grow: 3, color: wet ? "#c0fff4" : "#d8b888", kind: "smoke", alpha: 0.5 });
    if (!p.jump) FX.shadow(ctx, gx, gy, 8, 1.8, 0.28);
    gator(ctx, gx, gy, p.dir, i ? PAL : MOSS, { t, step: walking ? m.step : undefined, air: p.jump ? (p.yf < 0 ? -1 : 1) : 0, blink: blink(t, i) });
    if (s.players > 1) say(ctx, `P${i + 1}`, gx, gy - 33, { size: 7, color: i ? PAL.a : "#c8ff90" });
  }

  // ---------- screens ----------
  function play(ctx, s, v) {
    const p = s.player[0], info = LEVEL.info, m = FX.follow(p, 22, 60);
    if (run !== p) { run = p; cam.y = m.y - 112; FX.clear(); FX.mem(p).start = v.t; }
    cam.x = Math.min(Math.max(m.x - W / 2, -v.x - TW * 0.75), info.width_c - (v.x + v.w) + TW * 0.75);
    cam.y += (Math.min(m.y - 112, info.height_c - 190) - cam.y) * FX.ease(7);
    forest(ctx, v, cam.x, FX.clamp((SURFACE - 120 - cam.y) * 0.5, -40, 60));
    ctx.save(); ctx.translate(-cam.x, -cam.y); level(ctx, v);
    const won = s.screen === "epilogue", fx = info.gx * TW + (won ? 26 : 12), fy = (info.gy + 1) * TH; FX.glow(ctx, fx, fy - 14, 34, "#ffd0e8", 0.45); FX.shadow(ctx, fx, fy, 8, 1.8, 0.28); gator(ctx, fx, fy, won ? 0 : p.x > fx ? 1 : 0, FERN, { t: v.t, wave: true, blink: blink(v.t, 2) });
    if (won) { for (let i = 0; i < 3; i++) { const q = (v.t * 0.6 + i / 3) % 1; ctx.globalAlpha = 1 - q; heart(ctx, fx - 6 + i * 6 + Math.sin(v.t * 3 + i) * 3, fy - 32 - q * 26, 3.4); ctx.globalAlpha = 1; } } else if (Math.abs(p.x - fx) < 200) { say(ctx, "Fern!", fx, fy - 35 + Math.sin(v.t * 4), { size: 8, color: "#ffc0dc" }); }
    for (let i = s.players - 1; i >= 0; i--) hero(ctx, s, i); FX.particles(ctx); water(ctx, v); ctx.restore();
    FX.vignette(ctx, 0.35, "#06241c"); if (cam.y > SURFACE) { ctx.fillStyle = "rgba(10,8,34,.25)"; ctx.fillRect(v.x, v.y, v.w, v.h); }
    if (won) return;
    // distance left to Fern
    const w = Math.min(190, v.w - 90), x = W / 2 - w / 2, y = v.y + 15, q = FX.clamp(1 - Math.abs(fx - p.x) / (fx - LEVEL.spawn.x), 0, 1); FX.bar(ctx, x, y - 3.5, w, 7, q, ["#b8f060", "#4ea63c"]);
    gator(ctx, x + w * q - 2, y + 7, 1, MOSS, { t: 0, scale: 0.62 }); heart(ctx, x + w + 8, y, 4);
    const age = v.t - FX.mem(p).start; if (age < 8) { ctx.globalAlpha = Math.min(1, 8 - age); keys(ctx, s.players, v.y + v.h - 13); ctx.globalAlpha = 1; }
  }
  function keys(ctx, players, y) {
    const row = (list, yy) => { ctx.font = `700 7px ${FONT}`; const sizes = list.map(([k, n]) => [ctx.measureText(k).width + 7, ctx.measureText(n).width + 9]), total = sizes.reduce((a, b) => a + b[0] + b[1], 0); let x = W / 2 - total / 2; list.forEach(([k, n], i) => { const [a, b] = sizes[i]; FX.box(ctx, x, yy - 5, a, 10, 3); FX.ink(ctx, "#fff8dc", 1.2, INK); FX.text(ctx, k, x + a / 2, yy + 0.3, { font: FONT, size: 7, color: INK }); say(ctx, n, x + a + 3, yy + 0.3, { size: 7, align: "left", width: 2 }); x += a + b; }); };
    if (players > 1) row([["A D", "P2 walk"], ["F", "P2 jump"]], y - 13); row([["← →", players > 1 ? "P1 walk" : "Walk"], ["Right Ctrl", players > 1 ? "P1 jump" : "Jump"], ["Pause", "Pause"], ["Esc", "Quit"]], y);
  }
  function shade(ctx, v, c) { ctx.fillStyle = c; ctx.fillRect(v.x, v.y, v.w, v.h); }
  function clearing(ctx, v) { const x = v.t * (v.calm ? 2 : 10); forest(ctx, v, x, 0); cam.x = 0; const y = H - 28; ctx.save(); ctx.translate(0, y - SURFACE); for (let i = Math.floor(v.x / TW) - 1; i < (v.x + v.w) / TW + 1; i++) for (const r of [30, 31]) { ctx.save(); ctx.translate((i - 30) * TW, 0); earth(ctx, 30, r); ctx.restore(); } ctx.restore(); return y; }
  function logo(ctx, y, size) { for (const [str, dy, k] of [["Gator", 0, 1], ["Canopy Run", size * 0.86, 0.8]]) { const o = { size: size * k }; say(ctx, str, W / 2, y + dy + 2.4, { ...o, color: "#a8481c", width: size * 0.3 }); say(ctx, str, W / 2, y + dy, { ...o, color: FX.fade(ctx, 0, y + dy - size * 0.4, 0, y + dy + size * 0.4, ["#fffbd0", "#ffd84a", "#f4962a"]), width: size * 0.2 }); } }
  function menu(ctx, s, v) {
    const y = clearing(ctx, v), t = v.t; tree(ctx, 18, y - TH, 5); tree(ctx, 278, y - TH, 9); gator(ctx, 62, y, 1, MOSS, { t, scale: 2, blink: blink(t, 0) }); gator(ctx, 258, y, 0, s.menuPos === 1 ? PAL : FERN, { t, scale: 2, wave: s.menuPos !== 1, blink: blink(t, 1) }); FX.vignette(ctx, 0.35, "#06241c"); logo(ctx, 34, 36);
    MENU.forEach((m, i) => { const on = s.menuPos === i, by = 95 + i * 24, bw = on ? 104 : 94; FX.box(ctx, W / 2 - bw / 2, by + 2, bw, 20, 8); ctx.fillStyle = INK; ctx.fill(); FX.box(ctx, W / 2 - bw / 2, by, bw, 20, 8); FX.ink(ctx, FX.fade(ctx, 0, by, 0, by + 20, on ? ["#ffd24a", "#f08a2a"] : ["#6cc05a", "#3a8a44"]), 1.8, INK); ctx.fillStyle = "rgba(255,255,255,.3)"; FX.box(ctx, W / 2 - bw / 2 + 4, by + 2.4, bw - 8, 3, 1.5); ctx.fill(); say(ctx, m, W / 2, by + 10.6, { size: on ? 11 : 10 }); });
    say(ctx, "Arrow keys to choose, Enter to start", W / 2, H - 9, { size: 7.5, width: 2 });
  }
  function intro(ctx, s, v) {
    const y = clearing(ctx, v), t = v.t, first = s.introT < 2; FX.vignette(ctx, 0.6, "#06241c");
    if (first) { shade(ctx, v, "rgba(8,32,28,.45)"); say(ctx, "Two gators, one jungle", W / 2, 74, { size: 21, color: "#fff4c0" }); say(ctx, "After a 1999 game by Johan Peitz", W / 2, 99, { size: 10 }); } else logo(ctx, 62, 40);
    const x = v.x - 20 + FX.clamp(s.introT * 70, 0, v.w + 60); gator(ctx, x, y, 1, MOSS, { t, step: t * 9, scale: 1.5 }); gator(ctx, x - 42, y, 1, PAL, { t, step: t * 9 + 1, scale: 1.5 }); say(ctx, `Version ${DATA.version} · Press Enter to skip`, W / 2, H - 9, { size: 7.5, width: 2 });
  }
  function over(ctx, v) { const y = clearing(ctx, v), t = v.t; FX.vignette(ctx, 0.5, "#06241c"); say(ctx, "Thanks for playing!", W / 2, 66, { size: 26, color: "#ffe27a", width: 5 }); say(ctx, "Press Enter for the menu", W / 2, 94, { size: 11 }); gator(ctx, 112, y, 1, MOSS, { t, scale: 1.8, wave: true }); gator(ctx, 160, y, 1, FERN, { t: t + 1, scale: 1.8, wave: true }); gator(ctx, 212, y, 0, PAL, { t: t + 2, scale: 1.8, wave: true }); }

  function render(s, ctx) {
    const v = FX.begin(ctx, W, H);
    if (s.screen === "intro") { intro(ctx, s, v); return; }
    if (s.screen === "over") { over(ctx, v); return; }
    if (s.screen === "menu") { menu(ctx, s, v); return; }
    play(ctx, s, v);
    if (s.screen === "epilogue") { const line = DATA.texts.congrats[Math.min(s.epilogueStep, DATA.texts.congrats.length - 1)]; say(ctx, line, W / 2, 48, { size: 25, color: "#ffe27a", width: 6, fit: 300 }); }
    if (s.paused) { shade(ctx, v, "rgba(8,32,28,.6)"); say(ctx, "Paused", W / 2, 78, { size: 34, color: "#ffe27a", width: 7 }); keys(ctx, s.players, 122); }
  }

  GF.RENDER = { render, W: W * 3, H: H * 3, IW: W, IH: H };
  if (typeof module !== "undefined" && module.exports) module.exports = GF.RENDER;
})();
