/* Gator Canopy Run — pure simulation core.
   Faithful port of the recovered physics from MOSS.C play():
   20Hz fixed tick, xf=±2 walk, variable jump (yf=-20, released
   early -> yf>>=1), gravity yf++/tick, y += yf>>2, collision
   probes at feet(y+4)/body(y-8)/head(y-20) and x-1/x+9.
   GF_SIM.step drives everything headlessly. */
(function () {
  const GF = (window.GF = window.GF || {});
  const DATA = GF.DATA;
  const LEVEL = GF.LEVEL;
  const T = DATA.screen;

  function isGroundPx(x, y) {
    const cx = Math.floor(x / T.tileW), cy = Math.floor(y / T.tileH);
    if (cx < 0 || cy < 0 || cx >= 128 || cy >= 128) return true; // OOB solid
    return LEVEL.map[cx][cy].type !== 0;
  }

  function newGame() {
    return {
      screen: "intro", introT: 0, menuPos: 0, players: 1, epilogueStep: 0, epilogueT: 0,
      done: 0, time: 0, acc: 0, paused: false,
      player: [null, null],
    };
  }
  function startPlay(s, nplayers) {
    s.players = nplayers; // 1 or 2
    s.done = 0; s.epilogueStep = 0; s.epilogueT = 0;
    for (let i = 0; i < 2; i++) {
      s.player[i] = i < nplayers ? {
        x: LEVEL.spawn.x + i * 20, y: LEVEL.spawn.y,
        dir: 1, xf: 0, yf: 0, jump: 0, image: 1, anim: 0,
        alive: true, spot: [0, 0],
      } : null;
    }
    s.screen = "play";
  }

  function tickPlayer(s, i, input) {
    const p = s.player[i];
    const info = LEVEL.info;
    const ox = p.x, oy = p.y;
    p.xf = 0;
    if (input.left) { p.xf = -DATA.physics.speed; p.dir = 0; }
    if (input.right) { p.xf = DATA.physics.speed; p.dir = 1; }
    if (input.left || input.right) { p.anim++; if (p.anim >= 4) p.anim = 0; }
    else p.image = 1;
    p.x += p.xf;

    // horizontal collision: body probes at y+4, y-8, y-20
    for (const dy of [4, -8, -20]) {
      p.spot[0] = isGroundPx(p.x - 1, p.y + dy);
      p.spot[1] = isGroundPx(p.x + 9, p.y + dy);
      if (p.spot[0] || p.spot[1]) { p.x = ox; break; }
    }

    // jump: press -> yf=-20; release while rising -> halve
    if (input.jump && !p.jump) { p.yf = DATA.physics.jumpVel; p.jump = 1; }
    if (!input.jump && p.yf < 0) p.yf = p.yf >> 1;

    // walked off ledge?
    p.spot[0] = isGroundPx(p.x, p.y + 4);
    p.spot[1] = isGroundPx(p.x + 8, p.y + 4);
    if (!p.spot[0] && !p.spot[1]) p.jump = 1;

    if (p.jump) p.yf++;
    p.y += p.yf >> DATA.physics.yScale;

    // head bump: revert vertical move
    p.spot[0] = isGroundPx(p.x - 1, p.y - 20);
    p.spot[1] = isGroundPx(p.x + 9, p.y - 20);
    if (p.spot[0] || p.spot[1]) { p.y = oy; p.yf = 0; p.jump = 1; }

    // landing
    p.spot[0] = isGroundPx(p.x, p.y + 4);
    p.spot[1] = isGroundPx(p.x + 8, p.y + 4);
    if (p.spot[0] || p.spot[1]) {
      p.jump = 0; p.yf = 0;
      while (isGroundPx(p.x, p.y + 4)) p.y--;
      while (isGroundPx(p.x + 8, p.y + 4)) p.y--;
    }

    // goal: player cell == goal cell
    if (Math.floor(p.x / T.tileW) === info.gx && Math.floor(p.y / T.tileH) === info.gy) {
      s.done = i + 1;
    }
  }

  function step(s, input, dt) {
    s.time += dt;
    if (s.screen === "intro") {
      s.introT += dt;
      if (s.introT > 6 || input.skip) { s.screen = "menu"; s.introT = 0; }
      return;
    }
    if (s.screen === "menu") {
      if (input.up) s.menuPos = Math.max(0, s.menuPos - 1);
      if (input.down) s.menuPos = Math.min(2, s.menuPos + 1);
      if (input.select !== undefined) {
        if (input.select === 0) startPlay(s, 1);
        else if (input.select === 1) startPlay(s, 2);
        else s.screen = "over";
      }
      return;
    }
    if (s.screen === "play") {
      if (input.pause) s.paused = !s.paused;
      if (s.paused) return;
      if (input.quit) { s.screen = "over"; return; }
      s.acc += dt;
      const tick = 1 / DATA.physics.tickHz;
      let guard = 0;
      while (s.acc >= tick && guard++ < 10 && s.screen === "play") {
        s.acc -= tick;
        for (let i = 0; i < s.players; i++) {
          if (s.player[i] && s.player[i].alive) tickPlayer(s, i, (input.p && input.p[i]) || {});
        }
        if (s.done) {
          s.screen = "epilogue";
          s.epilogueStep = 0; s.epilogueT = 0;
        }
      }
      return;
    }
    if (s.screen === "epilogue") {
      s.epilogueT += dt;
      if (s.epilogueT > 1.4) { s.epilogueStep++; s.epilogueT = 0; }
      if (s.epilogueStep >= DATA.texts.congrats.length) { s.screen = "over"; }
      return;
    }
    if (s.screen === "over" && input.quit) s.screen = "menu";
  }

  GF.SIM = { newGame, startPlay, step, isGroundPx };
  if (typeof module !== "undefined" && module.exports) module.exports = GF.SIM;
})();
