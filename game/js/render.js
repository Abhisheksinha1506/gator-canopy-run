/* Gator Canopy Run — canvas renderer.
   320x200 internal resolution scaled up; port of draw_screen():
   parallax jungle bkg, 15x11 visible cells of 24x20, two tile
   layers, player sprites, girl goal, menu/intro/epilogue/pause. */
(function () {
  const GF = (window.GF = window.GF || {});
  const DATA = GF.DATA, SIM = GF.SIM, LEVEL = GF.LEVEL;
  const T = DATA.screen, W = T.w, H = T.h;

  // deterministic jungle backdrop strip (640x200 conceptually,
  // drawn procedurally): sky gradient + far canopy + near trunks
  function drawBkg(ctx, camX) {
    // sky
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#79b8e8"); g.addColorStop(0.6, "#a8d8a0"); g.addColorStop(1, "#4e8a4e");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // far canopy layer (parallax 1/4)
    ctx.fillStyle = "#3e7a3e";
    const off1 = -(camX % 640) / 4;
    for (let x = off1 - 640; x < W + 640; x += 160) {
      ctx.beginPath(); ctx.arc(x + 40, 30, 55, 0, 7); ctx.arc(x + 110, 22, 45, 0, 7); ctx.fill();
    }
    // mid canopy
    ctx.fillStyle = "#2f6631";
    const off2 = -(camX % 640) / 2;
    for (let x = off2 - 640; x < W + 640; x += 200) {
      ctx.beginPath(); ctx.arc(x + 60, 46, 60, 0, 7); ctx.arc(x + 150, 38, 48, 0, 7); ctx.fill();
    }
    // trunks
    ctx.fillStyle = "#5a3a1e";
    const off3 = -(camX % 480);
    for (let x = off3 - 480; x < W + 480; x += 120) {
      ctx.fillRect(x + 20, 60, 10, 140); ctx.fillRect(x + 90, 70, 8, 130);
    }
  }

  function drawTile(ctx, sx, sy, cell, layer) {
    const px = sx * T.tileW, py = sy * T.tileH;
    const t0 = cell.tile[0], t1 = cell.tile[1];
    if (layer === 0) {
      if (t0 === 1) { // ground: dirt + grass top
        ctx.fillStyle = "#7a4a22"; ctx.fillRect(px, py, T.tileW, T.tileH);
        ctx.fillStyle = "#3e8a3e"; ctx.fillRect(px, py, T.tileW, 6);
        ctx.fillStyle = "#54a84f";
        for (let i = 0; i < 5; i++) ctx.fillRect(px + (i * 5) % 22, py + 1 + (i % 3), 3, 3);
      } else if (t0 === 2) { // platform: lighter dirt slab
        ctx.fillStyle = "#8a5a2e"; ctx.fillRect(px, py, T.tileW, T.tileH);
        ctx.fillStyle = "#54a84f"; ctx.fillRect(px, py, T.tileW, 5);
        ctx.strokeStyle = "#5a3a1e"; ctx.strokeRect(px + 0.5, py + 0.5, T.tileW - 1, T.tileH - 1);
      }
    } else {
      if (t1 === 4) { // water
        ctx.fillStyle = "#2a6ab0"; ctx.fillRect(px, py, T.tileW, T.tileH);
        ctx.fillStyle = "#5ab0e8";
        const w = Math.sin(performance.now() / 300 + px) * 3;
        ctx.fillRect(px + 2, py + 6 + w, T.tileW - 4, 2);
        ctx.fillRect(px + 4, py + 13 - w, T.tileW - 8, 2);
      } else if (t1 === 5) { // tree
        ctx.fillStyle = "#5a3a1e"; ctx.fillRect(px + 10, py + 8, 5, 12);
        ctx.fillStyle = "#1e5a1e";
        ctx.beginPath(); ctx.arc(px + 12, py + 8, 11, 0, 7); ctx.fill();
        ctx.fillStyle = "#2f7a2f";
        ctx.beginPath(); ctx.arc(px + 8, py + 5, 6, 0, 7); ctx.fill();
      } else if (t1 === 6) { // XXIX marker (drawn as group below)
      }
    }
  }

  function drawGator(ctx, x, y, dir, frame) {
    // side-view gator ~18x14px, flipped by dir
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    if (!dir) ctx.scale(-1, 1);
    const bob = frame === 2 ? -1 : 0;
    ctx.fillStyle = "#3e7a2e";
    // body
    ctx.beginPath(); ctx.ellipse(0, bob, 9, 4.5, 0, 0, 7); ctx.fill();
    // tail
    ctx.beginPath(); ctx.moveTo(-8, bob); ctx.lineTo(-14, bob - 3); ctx.lineTo(-14, bob + 3); ctx.closePath(); ctx.fill();
    // snout
    ctx.beginPath(); ctx.ellipse(8, bob - 1, 5, 2.5, 0, 0, 7); ctx.fill();
    // eye
    ctx.fillStyle = "#ffe9a0"; ctx.fillRect(6, bob - 4, 2, 2);
    // legs
    ctx.fillStyle = "#2f5a22";
    const lp = frame === 1 ? 2 : 0;
    ctx.fillRect(-4, 3 + lp, 3, 4 - lp); ctx.fillRect(3, 3 - lp, 3, 4 + lp);
    ctx.restore();
  }
  function drawFern(ctx, x, y) {
    ctx.save(); ctx.translate(Math.round(x), Math.round(y));
    ctx.fillStyle = "#e87a9a";
    ctx.fillRect(-2, -14, 5, 9);            // dress
    ctx.fillStyle = "#f0c8a0";
    ctx.fillRect(-2, -18, 5, 5);            // head
    ctx.fillStyle = "#5a3a1e";
    ctx.fillRect(-3, -21, 7, 3);            // hair
    ctx.fillStyle = "#222";
    ctx.fillRect(1, -16, 1, 1);             // eye
    ctx.restore();
  }

  function render(s, ctx) {
    const cam = s.screen === "play" || s.screen === "epilogue" ? s.player[0] : null;
    ctx.imageSmoothingEnabled = false;
    if (!cam) {
      // menu/intro backdrop: jungle scene
      drawBkg(ctx, s.time * 30);
      drawMenu(s, ctx);
      return;
    }
    // camera (port of draw_screen math)
    const info = LEVEL.info;
    const screenx = Math.min(Math.max(cam.x - 159, 0), info.width_c - 350);
    const sx = Math.floor(screenx / T.tileW), sxadj = screenx - sx * T.tileW;
    const screeny = Math.min(Math.max(cam.y - 90, 0), info.height_c - 200);
    const sy = Math.floor(screeny / T.tileH), syadj = screeny - sy * T.tileH;

    drawBkg(ctx, screenx);

    // bg tile layer
    for (let x = 0; x < 15; x++) for (let y = 0; y < 11; y++) {
      const cx = sx + x, cy = sy + y;
      if (cx < 0 || cy < 0 || cx >= 128 || cy >= 128) continue;
      drawTile(ctx, x, y, LEVEL.map[cx][cy], 0);
    }
    // fg tile layer (non-solid deco drawn after players? original:
    // fg layer drawn AFTER players — water/trees overlay)
    for (let x = 0; x < 15; x++) for (let y = 0; y < 11; y++) {
      const cx = sx + x, cy = sy + y;
      if (cx < 0 || cy < 0 || cx >= 128 || cy >= 128) continue;
      drawTile(ctx, x, y, LEVEL.map[cx][cy], 1);
    }
    // XXIX group text in cave
    ctx.fillStyle = "#d8c890"; ctx.font = "bold 8px monospace"; ctx.textAlign = "center";
    let seenX = false;
    for (let x = 0; x < 15; x++) for (let y = 0; y < 11; y++) {
      const cx = sx + x, cy = sy + y;
      if (cx >= 0 && cy >= 0 && cx < 128 && cy < 128 && LEVEL.map[cx][cy].tile[1] === 6) {
        if (!seenX) { ctx.fillText("XXIX", x * T.tileW + T.tileW * 2 - sxadj, y * T.tileH + 14 - syadj); seenX = true; }
      }
    }
    ctx.textAlign = "left";

    // players
    for (let i = 0; i < s.players; i++) {
      const p = s.player[i];
      if (!p || !p.alive) continue;
      const px = p.x - screenx - 8, py = p.y - screeny - 21;
      const frame = p.jump ? 2 : (p.xf !== 0 ? 1 + (Math.floor(s.time * 8) % 2) : 1);
      drawGator(ctx, px, py, p.dir, frame);
      if (i === 1) { // P2 marker
        ctx.fillStyle = "#ffe9a0"; ctx.font = "6px monospace";
        ctx.fillText("P2", px - 4, py - 12);
      }
    }
    // Fern goal
    const gx = info.gx * 24 - screenx - 8, gy = info.gy * 20 - screeny - 6;
    drawFern(ctx, gx, gy);

    if (s.paused) {
      ctx.fillStyle = "#000a"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#fff"; ctx.font = "bold 16px monospace"; ctx.textAlign = "center";
      ctx.fillText(DATA.texts.paused, W / 2, H / 2);
      ctx.textAlign = "left";
    }
  }

  function drawMenu(s, ctx) {
    if (s.screen === "intro") {
      const cards = [
        ["Two gators, one jungle", "after a 1999 game by Johan Peitz"],
        [DATA.texts.title, DATA.texts.presents],
      ];
      const idx = Math.min(1, Math.floor(s.introT / 2));
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#fff"; ctx.font = "bold 18px monospace"; ctx.textAlign = "center";
      ctx.fillText(cards[idx][0], W / 2, 80);
      ctx.font = "12px monospace"; ctx.fillStyle = "#9cf";
      ctx.fillText(cards[idx][1], W / 2, 104);
      ctx.fillStyle = "#567"; ctx.font = "9px monospace";
      ctx.fillText("v" + DATA.version + " — " + DATA.year + " — ENTER to skip", W / 2, H - 12);
      ctx.textAlign = "left";
      return;
    }
    if (s.screen === "over") {
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#fff"; ctx.font = "bold 16px monospace"; ctx.textAlign = "center";
      ctx.fillText("Thanks for playing.", W / 2, 90);
      ctx.fillStyle = "#ffe9a0"; ctx.font = "11px monospace";
      ctx.fillText("ESC — back to title", W / 2, 116);
      ctx.textAlign = "left";
      return;
    }
    if (s.screen === "epilogue") {
      // handled by caller? epilogue has cam — draw here anyway
      return;
    }
    // menu
    ctx.fillStyle = "#1e4a1e";
    // title
    ctx.fillStyle = "#ffe9a0"; ctx.font = "bold 26px monospace"; ctx.textAlign = "center";
    ctx.fillText("MOSS THE", W / 2, 60);
    ctx.fillText("GATOR", W / 2, 88);
    // gator logo-ish
    drawGator(ctx, W / 2 - 10, 108, 1, 1);
    ctx.fillStyle = "#fff"; ctx.font = "13px monospace";
    DATA.texts.menu.forEach((m, i) => {
      const y = 140 + i * 20;
      if (s.menuPos === i) {
        ctx.fillStyle = "#ffe9a0";
        ctx.beginPath(); ctx.moveTo(105, y - 8); ctx.lineTo(112, y - 3); ctx.lineTo(105, y + 2); ctx.fill();
      }
      ctx.fillStyle = s.menuPos === i ? "#ffe9a0" : "#cfe8cf";
      ctx.fillText(m, W / 2, y);
    });
    ctx.fillStyle = "#8ab"; ctx.font = "9px monospace";
    ctx.fillText("arrows + ENTER — ESC quit", W / 2, H - 14);
    ctx.textAlign = "left";
  }

  function renderEpilogue(s, ctx) {
    // draw world dimmed + centered text card
    ctx.fillStyle = "#000000cc"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fff"; ctx.font = "bold 16px monospace"; ctx.textAlign = "center";
    const line = DATA.texts.congrats[Math.min(s.epilogueStep, DATA.texts.congrats.length - 1)];
    ctx.fillText(line, W / 2, H / 2);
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
