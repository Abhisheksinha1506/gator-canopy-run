/* Gator Canopy Run — input shell + main loop. */
(function () {
  const GF = (window.GF = window.GF || {});
  const SIM = GF.SIM, RENDER = GF.RENDER;
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  canvas.width = RENDER.IW; canvas.height = RENDER.IH;

  let s = SIM.newGame();
  const keys = {};
  const DT = 1 / 60;
  let pendingSelect = false;

  const KEYMAP = {
    ArrowLeft: "l", ArrowRight: "r",
    KeyA: "a", KeyD: "d2", KeyF: "j2",
    ControlRight: "j1",
    ArrowUp: "mu", ArrowDown: "md",
    Pause: "pause", Escape: "esc", Enter: "enter", NumpadEnter: "enter",
  };
  window.addEventListener("keydown", (e) => {
    const k = KEYMAP[e.code];
    if (k) { keys[k] = true; e.preventDefault(); }
    if ((e.code === "Enter" || e.code === "NumpadEnter") && !e.repeat) {
      if (s.screen === "menu") pendingSelect = true;
      else if (s.screen === "over") s.screen = "menu";
    }
    if (e.code === "Escape" && !e.repeat) {
      if (s.screen === "over" || s.screen === "menu") s = SIM.newGame();
      // in play, ESC flows through input.quit -> sim 'over' screen
    }
  });
  window.addEventListener("keyup", (e) => {
    const k = KEYMAP[e.code];
    if (k) keys[k] = false;
  });

  let prevPause = false, prevUp = false, prevDown = false;
  function input() {
    const inp = {
      p: [
        { left: !!keys.l, right: !!keys.r, jump: !!keys.j1 },
        { left: !!keys.a, right: !!keys.d2, jump: !!keys.j2 },
      ],
      up: !!keys.mu && !prevUp, down: !!keys.md && !prevDown,
      select: pendingSelect ? s.menuPos : undefined,
      skip: !!keys.enter,
      pause: !!keys.pause && !prevPause,
      quit: !!keys.esc,
    };
    prevPause = !!keys.pause;
    prevUp = !!keys.mu; prevDown = !!keys.md;
    pendingSelect = false;
    return inp;
  }

  function frame() {
    SIM.step(s, input(), DT);
    RENDER.render(s, ctx);
    requestAnimationFrame(frame);
  }
  frame();
})();
