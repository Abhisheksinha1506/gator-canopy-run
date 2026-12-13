/* Gator Canopy Run — canvas renderer.
   320x200 internal resolution. Upgraded jungle: layered canopy
   parallax, god rays, detailed gator sprites with walk/jump poses,
   Fern goal, water shimmer, styled menus and epilogue card. */
(function () {
  const GF = (window.GF = window.GF || {});
  const DATA = GF.DATA, SIM = GF.SIM, LEVEL = GF.LEVEL;
  const FX = window.FX;
  const T = DATA.screen, W = T.w, H = T.h;

  // ---------- backdrop ----------
  function drawBkg(ctx, camX, time) {
    const t = time || 0;
    // sky
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#5aa8e0"); g.addColorStop(0.55, "#9fd08a"); g.addColorStop(1, "#3e7a44");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // sun glow
    if (FX && FX.glow) FX.glow(ctx, W * 0.75, 34, 60, "#fff3c4", 0.35);
    ctx.fillStyle = "#fff6d8"; ctx.beginPath(); ctx.arc(W * 0.75, 34, 12, 0, 7); ctx.fill();
    // god rays
    ctx.save(); ctx.globalAlpha = 0.10; ctx.fillStyle = "#fffbe0";
    for (let i = 0; i < 4; i++) {
      const rx = W * (0.15 + i * 0.22) - (camX * 0.05 % 40);
      ctx.beginPath();
      ctx.moveTo(rx, 0); ctx.lineTo(rx + 26, 0); ctx.lineTo(rx + 60, H * 0.6); ctx.lineTo(rx + 20, H * 0.6);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // far canopy (parallax 1/4)
    ctx.fillStyle = "#2e6434";
    const off1 = -(camX % 640) / 4;
    for (let x = off1 - 640; x < W + 640; x += 160) {
      ctx.beginPath(); ctx.arc(x + 40, 34, 52, 0, 7); ctx.arc(x + 112, 26, 42, 0, 7); ctx.fill();
      ctx.fillStyle = "#3a7a40"; ctx.beginPath(); ctx.arc(x + 36, 30, 30, 0, 7); ctx.fill(); ctx.fillStyle = "#2e6434";
    }
    // mid canopy
    ctx.fillStyle = "#24522c";
    const off2 = -(camX % 640) / 2;
    for (let x = off2 - 640; x < W + 640; x += 200) {
      ctx.beginPath(); ctx.arc(x + 60, 52, 58, 0, 7); ctx.arc(x + 152, 44, 46, 0, 7); ctx.fill();
      ctx.fillStyle = "#2e6434"; ctx.beginPath(); ctx.arc(x + 56, 48, 34, 0, 7); ctx.fill(); ctx.fillStyle = "#24522c";
    }
    // hanging vines
    ctx.strokeStyle = "rgba(40,90,40,0.6)"; ctx.lineWidth = 1;
    for (let i = 0; i < 14; i++) {
      const vx = ((i * 173 - camX * 0.7) % (W + 80) + W + 80) % (W + 80) - 40;
      const sway = Math.sin(t * 1.4 + i) * 3;
      ctx.beginPath(); ctx.moveTo(vx, 40 + (i % 3) * 10);
      ctx.quadraticCurveTo(vx + sway, 70, vx + sway * 1.6, 95 + (i % 4) * 12); ctx.stroke();
    }
    // trunks
    ctx.fillStyle = "#4e3319";
    const off3 = -(camX % 480);
    for (let x = off3 - 480; x < W + 480; x += 120) {
      ctx.fillRect(x + 20, 58, 11, 142); ctx.fillRect(x + 90, 68, 8, 132);
      ctx.fillStyle = "rgba(255,255,255,0.06)"; ctx.fillRect(x + 20, 58, 4, 142); ctx.fillRect(x + 90, 68, 3, 132);
      ctx.fillStyle = "#4e3319";
      // moss
      ctx.fillStyle = "rgba(80,140,60,0.5)"; ctx.fillRect(x + 20, 58, 11, 8); ctx.fillRect(x + 90, 68, 8, 6);
      ctx.fillStyle = "#4e3319";
    }
    // fireflies / pollen motes
    for (let i = 0; i < 16; i++) {
      const fx = ((i * 97 + Math.sin(t * 0.7 + i) * 20 - camX * 0.3) % (W + 20) + W + 20) % (W + 20) - 10;
      const fy = 60 + ((i * 53) % 120) + Math.sin(t + i * 2) * 8;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2.5 + i * 1.7));
      ctx.fillStyle = `rgba(255,240,150,${tw * 0.8})`;
      ctx.fillRect(fx, fy, 1.5, 1.5);
    }
    // foreground grass fringe at bottom
    ctx.fillStyle = "#1e4a20";
    for (let x = 0; x < W; x += 14) {
      const h = 6 + ((x * 7) % 9);
      ctx.beginPath(); ctx.moveTo(x - (camX * 0.9) % 14, H); ctx.lineTo(x + 3 - (camX * 0.9) % 14, H - h); ctx.lineTo(x + 7 - (camX * 0.9) % 14, H); ctx.fill();
    }
  }

  // ---------- tiles ----------
  function drawTile(ctx, sx, sy, cell, layer, t) {
    const px = sx * T.tileW, py = sy * T.tileH;
    const t0 = cell.tile[0], t1 = cell.tile[1];
    if (layer === 0) {
      if (t0 === 1) { // ground: packed dirt + grass cap
        ctx.fillStyle = "#6e421f"; ctx.fillRect(px, py, T.tileW, T.tileH);
        const dg = ctx.createLinearGradient(0, py, 0, py + T.tileH);
        dg.addColorStop(0, "#8a5a2e"); dg.addColorStop(1, "#5a3418");
        ctx.fillStyle = dg; ctx.fillRect(px, py + 4, T.tileW, T.tileH - 4);
        // dirt speckles
        ctx.fillStyle = "rgba(0,0,0,0.15)";
        ctx.fillRect(px + 3 + ((sx * 7 + sy * 3) % 12), py + 10, 2, 2);
        ctx.fillRect(px + 14 + ((sx * 5) % 7), py + 14, 2, 2);
        // grass cap with blades
        ctx.fillStyle = "#3f8a3c"; ctx.fillRect(px, py, T.tileW, 6);
        ctx.fillStyle = "#57a84e";
        for (let i = 0; i < 6; i++) ctx.fillRect(px + (i * 5 + sx) % 21, py + 1 + (i % 2), 2, 3);
        ctx.fillStyle = "#2c6428"; ctx.fillRect(px, py + 5, T.tileW, 2);
      } else if (t0 === 2 || t0 === 3) { // platform slab
        ctx.fillStyle = "#7d5327"; ctx.fillRect(px, py, T.tileW, T.tileH);
        const pg = ctx.createLinearGradient(0, py, 0, py + T.tileH);
        pg.addColorStop(0, "#96703c"); pg.addColorStop(1, "#5f3d1c");
        ctx.fillStyle = pg; ctx.fillRect(px, py + 2, T.tileW, T.tileH - 2);
        // grass top
        ctx.fillStyle = "#3f8a3c"; ctx.fillRect(px, py, T.tileW, 5);
        ctx.fillStyle = "#57a84e";
        for (let i = 0; i < 5; i++) ctx.fillRect(px + (i * 5 + sy) % 20, py + 1, 2, 3);
        // edge shadow
        ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fillRect(px, py + T.tileH - 2, T.tileW, 2);
        ctx.strokeStyle = "#4a2f14"; ctx.lineWidth = 1;
        ctx.strokeRect(px + 0.5, py + 0.5, T.tileW - 1, T.tileH - 1);
        // support strut hint
        ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.fillRect(px + 2, py + 8, 2, T.tileH - 8);
      }
    } else {
      if (t1 === 4) { // water — animated shimmer
        ctx.fillStyle = "#1e4f8e"; ctx.fillRect(px, py, T.tileW, T.tileH);
        const wg = ctx.createLinearGradient(0, py, 0, py + T.tileH);
        wg.addColorStop(0, "#2a6ab0"); wg.addColorStop(1, "#16406e");
        ctx.fillStyle = wg; ctx.fillRect(px, py + 2, T.tileW, T.tileH - 2);
        ctx.fillStyle = "rgba(140,200,255,0.5)";
        const w1 = Math.sin(t * 3 + px * 0.1) * 2.5;
        ctx.fillRect(px + 2, py + 5 + w1, T.tileW - 4, 1.5);
        const w2 = Math.cos(t * 2.4 + py * 0.15) * 2;
        ctx.fillRect(px + 5, py + 12 - w2, T.tileW - 9, 1.5);
        ctx.fillStyle = "rgba(255,255,255,0.25)";
        ctx.fillRect(px + 3 + ((t * 8 + sx * 3) % 16), py + 3, 3, 1);
      } else if (t1 === 5) { // tree deco
        ctx.fillStyle = "#4a2e14"; ctx.fillRect(px + 10, py + 8, 5, 13);
        ctx.fillStyle = "#1e5a20";
        ctx.beginPath(); ctx.arc(px + 12, py + 7, 12, 0, 7); ctx.fill();
        const tg = ctx.createRadialGradient(px + 8, py + 3, 2, px + 12, py + 7, 12);
        tg.addColorStop(0, "#3a8a3a"); tg.addColorStop(1, "#1e5a20");
        ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(px + 12, py + 7, 12, 0, 7); ctx.fill();
        // hanging vine from canopy
        ctx.strokeStyle = "rgba(60,120,50,0.7)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(px + 12, py + 14); ctx.quadraticCurveTo(px + 14 + Math.sin(t + px) * 3, py + 26, px + 12, py + 34); ctx.stroke();
        ctx.fillStyle = "#e87a9a"; ctx.beginPath(); ctx.arc(px + 12 + Math.sin(t + px) * 3, py + 36, 2, 0, 7); ctx.fill();
      } else if (t1 === 6) { // XXIX marker group
      }
    }
  }

  // ---------- sprites ----------
  function drawGator(ctx, x, y, dir, frame, t) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (!dir) ctx.scale(-1, 1);
    const bob = frame === 2 ? -1.5 : (frame === 1 ? Math.sin(t * 12) * 0.6 : 0);
    const swish = frame === 1 ? Math.sin(t * 12) * 2 : 0;
    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.18)";
    ctx.beginPath(); ctx.ellipse(0, 4, 11, 3, 0, 0, 7); ctx.fill();
    // tail
    ctx.fillStyle = "#2f5a20";
    ctx.beginPath(); ctx.moveTo(-9, bob); ctx.lineTo(-17, bob - 4 + swish); ctx.lineTo(-17, bob + 4 - swish); ctx.closePath(); ctx.fill();
    // body
    const bg = ctx.createLinearGradient(0, -6, 0, 4);
    bg.addColorStop(0, "#4e8a3a"); bg.addColorStop(1, "#356e24");
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.ellipse(0, bob, 10, 5, 0, 0, 7); ctx.fill();
    // back ridge
    ctx.fillStyle = "#2f5a20";
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * 4 - 1.5, bob - 4); ctx.lineTo(i * 4, bob - 7); ctx.lineTo(i * 4 + 1.5, bob - 4); ctx.fill();
    }
    // legs
    ctx.fillStyle = "#2f5a22";
    const lp = frame === 1 ? 2 : (frame === 2 ? -1 : 0);
    ctx.fillRect(-5, 3 + lp, 3.5, 4 - lp * 0.5); ctx.fillRect(3, 3 - lp, 3.5, 4 + lp * 0.5);
    // snout + jaw
    ctx.fillStyle = "#4e8a3a";
    ctx.beginPath(); ctx.ellipse(9, bob - 0.5, 5.5, 2.8, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#356e24";
    ctx.beginPath(); ctx.ellipse(9, bob + 1.5, 4.5, 1.6, 0, 0, 7); ctx.fill();
    // teeth
    ctx.fillStyle = "#fff";
    ctx.fillRect(7, bob + 1, 1.5, 1.5); ctx.fillRect(11, bob + 1, 1.5, 1.5);
    // eye + nostril
    ctx.fillStyle = "#ffe9a0"; ctx.fillRect(7, bob - 3.5, 2.5, 2.5);
    ctx.fillStyle = "#222"; ctx.fillRect(8, bob - 2.5, 1.2, 1.2);
    ctx.fillStyle = "#1a1a1a"; ctx.fillRect(13, bob - 1.5, 1.2, 1.2);
    ctx.restore();
  }

  function drawFern(ctx, x, y, t) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y));
    const bob = Math.sin(t * 3) * 1.5;
    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.ellipse(0, 8, 10, 3, 0, 0, 7); ctx.fill();
    ctx.translate(0, bob * 0.4);
    // dress
    const dg = ctx.createLinearGradient(0, -12, 0, 6);
    dg.addColorStop(0, "#f27ba0"); dg.addColorStop(1, "#d15a82");
    ctx.fillStyle = dg;
    ctx.beginPath(); ctx.moveTo(-6, 6); ctx.lineTo(-4, -8); ctx.quadraticCurveTo(0, -13, 4, -8); ctx.lineTo(6, 6); ctx.closePath(); ctx.fill();
    // dress trim
    ctx.fillStyle = "#fff"; ctx.fillRect(-5.5, 3, 11, 2);
    // legs + shoes
    ctx.fillStyle = "#f0c8a0"; ctx.fillRect(-3, 6, 2.5, 4); ctx.fillRect(1, 6, 2.5, 4);
    ctx.fillStyle = "#5a3a1e"; ctx.fillRect(-4, 10, 4, 2); ctx.fillRect(0.5, 10, 4, 2);
    // arms
    ctx.strokeStyle = "#f0c8a0"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-4, -6); ctx.lineTo(-8, -1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -6); ctx.lineTo(8, -1); ctx.stroke();
    // head
    ctx.fillStyle = "#f0c8a0"; ctx.beginPath(); ctx.arc(0, -14, 7, 0, 7); ctx.fill();
    // hair
    ctx.fillStyle = "#5a3a1e";
    ctx.beginPath(); ctx.arc(0, -16, 7, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.fillRect(-7, -16, 3, 8); ctx.fillRect(4, -16, 3, 8);
    // face
    ctx.fillStyle = "#222";
    ctx.beginPath(); ctx.arc(-2.5, -14, 1, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(2.5, -14, 1, 0, 7); ctx.fill();
    ctx.strokeStyle = "#c0392b"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, -11, 2.5, 0.3, Math.PI - 0.3); ctx.stroke();
    ctx.fillStyle = "rgba(255,130,130,0.5)";
    ctx.beginPath(); ctx.arc(-4, -11, 1.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(4, -11, 1.5, 0, 7); ctx.fill();
    ctx.restore();
  }

  // ---------- render ----------
  function render(s, ctx) {
    const cam = s.screen === "play" || s.screen === "epilogue" ? s.player[0] : null;
    const t = s.time || 0;
    ctx.imageSmoothingEnabled = false;
    if (!cam) {
      drawBkg(ctx, t * 30, t);
      drawMenu(s, ctx);
      return;
    }
    const info = LEVEL.info;
    const screenx = Math.min(Math.max(cam.x - 159, 0), info.width_c - 350);
    const sx = Math.floor(screenx / T.tileW), sxadj = screenx - sx * T.tileW;
    const screeny = Math.min(Math.max(cam.y - 90, 0), info.height_c - 200);
    const sy = Math.floor(screeny / T.tileH), syadj = screeny - sy * T.tileH;

    drawBkg(ctx, screenx, t);

    // bg tile layer
    for (let x = 0; x < 15; x++) for (let y = 0; y < 11; y++) {
      const cx = sx + x, cy = sy + y;
      if (cx < 0 || cy < 0 || cx >= 128 || cy >= 128) continue;
      drawTile(ctx, x, y, LEVEL.map[cx][cy], 0, t);
    }
    // fg tile layer (water/trees overlay)
    for (let x = 0; x < 15; x++) for (let y = 0; y < 11; y++) {
      const cx = sx + x, cy = sy + y;
      if (cx < 0 || cy < 0 || cx >= 128 || cy >= 128) continue;
      drawTile(ctx, x, y, LEVEL.map[cx][cy], 1, t);
    }
    // players
    for (let i = 0; i < s.players; i++) {
      const p = s.player[i];
      if (!p || !p.alive) continue;
      const px = p.x - screenx - 8, py = p.y - screeny - 21;
      const frame = p.jump ? 2 : (p.xf !== 0 ? 1 + (Math.floor(t * 8) % 2) : 1);
      drawGator(ctx, px, py, p.dir, frame, t);
      if (i === 1) {
        ctx.fillStyle = "#ffe9a0"; ctx.font = "bold 6px monospace"; ctx.textAlign = "center";
        ctx.fillText("P2", px - 4, py - 13);
      }
    }
    // Fern goal
    const gx = info.gx * 24 - screenx - 8, gy = info.gy * 20 - screeny - 6;
    drawFern(ctx, gx, gy, t);
    // XXIX marker in cave
    ctx.fillStyle = "#e8d8a0"; ctx.font = "bold 8px monospace"; ctx.textAlign = "center";
    let seenX = false;
    for (let x = 0; x < 15; x++) for (let y = 0; y < 11; y++) {
      const cx = sx + x, cy = sy + y;
      if (cx >= 0 && cy >= 0 && cx < 128 && cy < 128 && LEVEL.map[cx][cy].tile[1] === 6) {
        if (!seenX) { ctx.fillText("XXIX", x * T.tileW + T.tileW * 2 - sxadj, y * T.tileH + 14 - syadj); seenX = true; }
      }
    }
    ctx.textAlign = "left";

    if (s.paused) {
      ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#fff"; ctx.font = "bold 16px monospace"; ctx.textAlign = "center";
      ctx.fillText(DATA.texts.paused, W / 2, H / 2);
      ctx.textAlign = "left";
    }
  }

  function drawMenu(s, ctx) {
    const t = s.time || 0;
    if (s.screen === "intro") {
      const cards = [
        ["Two gators, one jungle", "after a 1999 game by Johan Peitz"],
        [DATA.texts.title, DATA.texts.presents],
      ];
      const idx = Math.min(1, Math.floor(s.introT / 2));
      ctx.fillStyle = "#0a1a0a"; ctx.fillRect(0, 0, W, H);
      // jungle vignette
      const ig = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 200);
      ig.addColorStop(0, "#1e4a1e"); ig.addColorStop(1, "#0a1a0a");
      ctx.fillStyle = ig; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#fff"; ctx.font = "bold 18px monospace"; ctx.textAlign = "center";
      ctx.fillText(cards[idx][0], W / 2, 80);
      ctx.font = "12px monospace"; ctx.fillStyle = "#9cf";
      ctx.fillText(cards[idx][1], W / 2, 104);
      drawGator(ctx, W / 2 - 10, 130, 1, 1, t);
      drawFern(ctx, W / 2 + 40, 128, t);
      ctx.fillStyle = "#567"; ctx.font = "9px monospace";
      ctx.fillText("v" + DATA.version + " — " + DATA.year + " — ENTER to skip", W / 2, H - 12);
      ctx.textAlign = "left";
      return;
    }
    if (s.screen === "over") {
      ctx.fillStyle = "#0a140a"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#fff"; ctx.font = "bold 16px monospace"; ctx.textAlign = "center";
      ctx.fillText("Thanks for playing.", W / 2, 90);
      ctx.fillStyle = "#ffe9a0"; ctx.font = "11px monospace";
      ctx.fillText("ESC — back to title", W / 2, 116);
      drawGator(ctx, W / 2 - 10, 150, 1, 1, t);
      ctx.textAlign = "left";
      return;
    }
    // menu
    drawBkg(ctx, t * 20, t);
    // ground strip for menu
    ctx.fillStyle = "#6e421f"; ctx.fillRect(0, 168, W, 32);
    ctx.fillStyle = "#3f8a3c"; ctx.fillRect(0, 168, W, 6);
    // title
    ctx.fillStyle = "#ffe9a0"; ctx.font = "bold 30px monospace"; ctx.textAlign = "center";
    ctx.fillText("GATOR", W / 2, 46);
    ctx.fillStyle = "#cfe8cf"; ctx.font = "bold 14px monospace";
    ctx.fillText("CANOPY RUN", W / 2, 64);
    // gator logo
    drawGator(ctx, W / 2 - 10, 92, 1, 1, t);
    ctx.fillStyle = "#fff"; ctx.font = "12px monospace";
    DATA.texts.menu.forEach((m, i) => {
      const y = 128 + i * 18;
      if (s.menuPos === i) {
        ctx.fillStyle = "#ffe9a0";
        ctx.beginPath(); ctx.moveTo(104, y - 8); ctx.lineTo(112, y - 3); ctx.lineTo(104, y + 2); ctx.fill();
      }
      ctx.fillStyle = s.menuPos === i ? "#ffe9a0" : "#cfe8cf";
      ctx.fillText(m, W / 2, y);
    });
    ctx.fillStyle = "#8ab"; ctx.font = "9px monospace";
    ctx.fillText("arrows + ENTER — ESC quit", W / 2, H - 10);
    ctx.textAlign = "left";
  }

  function renderEpilogue(s, ctx) {
    ctx.fillStyle = "rgba(0,0,0,0.8)"; ctx.fillRect(0, 0, W, H);
    // decorative border
    ctx.strokeStyle = "#ffe9a0"; ctx.lineWidth = 2;
    ctx.strokeRect(14, 60, W - 28, H - 120);
    ctx.fillStyle = "#fff"; ctx.font = "bold 16px monospace"; ctx.textAlign = "center";
    const line = DATA.texts.congrats[Math.min(s.epilogueStep, DATA.texts.congrats.length - 1)];
    // wrap text simply
    const words = line.split(" "); let l = "", yy = H / 2 - 10;
    for (const w2 of words) {
      const test = l + w2 + " ";
      if (ctx.measureText(test).width > W - 60 && l) { ctx.fillText(l, W / 2, yy); l = w2 + " "; yy += 18; }
      else l = test;
    }
    if (l) ctx.fillText(l, W / 2, yy);
    ctx.fillStyle = "#ffe9a0"; ctx.font = "9px monospace";
    ctx.fillText("— " + DATA.texts.title + " —", W / 2, H / 2 + 70);
    ctx.textAlign = "left";
  }

  GF.RENDER = {
    render(s, ctx) {
      render(s, ctx);
      if (s.screen === "epilogue") renderEpilogue(s, ctx);
    },
    W: W * 3, H: H * 3, IW: W, IH: H,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = GF.RENDER;
})();
