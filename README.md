# Gator Canopy Run

![Concept art: Two young alligators bound across mossy jungle platforms toward Fern waiting on a far ledge.](docs/concept-art.svg)

One or two young gators run and jump through jungle screens to find a lost friend.

> Inspired by an older game. It is not affiliated with or endorsed by that game's creators or rights holders.

**Play it:** https://gator-canopy-run.vercel.app

![gator-canopy-run Architecture](docs/architecture.svg)

<details>
<summary>Technical Architecture &amp; Audit Flowchart (Mermaid)</summary>

```mermaid
flowchart TB
    subgraph Entry["1. Entry & Interface (JavaScript/HTML)"]
        UI["render.js, fx.js"]
    end
    subgraph Core["2. Audited Code Modules"]
        Logic["canopy, strip, forest, earth"]
    end
    subgraph Data["3. State, Assets & Integrations"]
        Store["Local Runtime"]
        Audit["[AUDIT] No CI/CD workflow (.github/workflows)"]
    end
    UI -->|"Invokes / Events"| Logic
    Logic -->|"Reads / Writes"| Store
    Logic -.->|"Audit Finding"| Audit
```

</details>

## Features

- **Faithful physics port** — the exact `play()` loop from
  `MOSS.C`: 20Hz fixed tick, ±2 px/frame walk, `yf=-20` jump
  impulse, variable jump height on early release (`yf >>= 1`),
  `y += yf >> 2` quarter-pixel vertical movement, and the same
  six collision probes (feet/body/head × left/right edge).
- **Authentic flow** — intro title cards ("Johan Peitz in
  association with … presents an uncomplete entry known as"),
  jungle menu with 1 PLAYER / 2 PLAYER / EXIT and hand cursor,
  epilogue "Congratulations! You completed the demo! Thanks for
  playing.", and ESC-to-quit.
- **Headless-testable sim** — pure JS core; `tests/smoke.js`
  validates screens, physics, goal detection, pit safety, and
  quit paths without a browser.
- **Zero dependencies** — plain HTML5 canvas and vanilla JS.

## How to play / controls

Open `game/index.html` directly in any modern browser — no server
required.

| Player | Walk | Jump |
|---|---|---|
| P1 | Arrow Left / Right | R-CTRL (hold for higher) |
| P2 | A / D | F |

| System | Key |
|---|---|
| Menu navigate / select | Arrow Up/Down + Enter |
| Pause | PAUSE |
| Quit | ESC |
| Skip intro | Enter |

## Getting started

1. Clone or download this repository.
2. Open `game/index.html` in a browser, or run
   `python3 -m http.server` inside `game/` and visit
   `http://localhost:8000`.
3. Pick 1 or 2 players, then trek right through the jungle to
   reach Fern on the far plateau.

To verify the simulation without a browser:

```
node game/tests/smoke.js
```

To lint all JavaScript:

```
for f in game/js/*.js game/tests/*.js; do node --check "$f"; done
```

## Game content

Solid tiles (ids 1–3) block movement; two-layer tiles allow water and tree decorations over terrain.

## Project structure

```
game/            Playable browser game (static site)
  index.html     Entry point
  css/style.css  Page styling
  js/data.js     Screen/physics/key constants and texts
  js/sim.js      Faithful physics + flow port (GF_SIM.step)
  js/render.js   Parallax jungle, tiles, sprites, screens
  js/game.js     Keyboard input shell
  tests/smoke.js Headless Node smoke test
wiki/            Documentation wiki (open wiki/index.html)
  01-overview.md … 06-faq.md
docs/            Build plan, playtest notes, known issues
TITLE.txt        Canonical game title
DESCRIPTION.txt  One-line repo description
TOPICS.txt       GitHub topics
LICENSE          MIT license
TODO.md          Future work
BUILD_COMMANDS.txt  Lint/smoke commands used by the build gate
```

## Roadmap / known issues

See `docs/KNOWN_ISSUES.md` and `TODO.md`.

## Credits

- Code, art and text in this repository: the project author, with AI assistance.
- Physics constants and level data come from the 1999 C source of a hobby platformer by Johan Peitz, who is not involved in this project. That material is not covered by this repository's MIT licence.

## License

MIT, see [LICENSE](LICENSE). It covers this project's own code, art and text.
