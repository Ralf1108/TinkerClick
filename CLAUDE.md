# TinkerClick

An original physics puzzle game for the browser (genre: chain-reaction machines).
Own name, own procedural graphics, own levels. **Not a remake of any existing game:**
the `binaries/` folder contains third-party game files. It is never unpacked or used and is
excluded from the repo via `.gitignore`.

GitHub: https://github.com/Ralf1108/TinkerClick (branch `main`, MIT license). In-game text,
docs and commit messages are in English; code comments and test output are still partly German. The README
screenshot is `docs/screenshot.png` (made with `?level=8&debug=run&t=6.3`).

Game rules, screens, physics and data formats: see [SPEC.md](SPEC.md).

## Run and test
- Play: open `index.html` in a browser (no build, no server needed).
- Test: `node test/levels.test.js` (checks that every level stays unsolved without parts and that
  the reference solution wins; `--trace` prints the ball's path).
- Debug URLs (any of them skips the title screen): `?level=3` opens level 3, `?debug=solution`
  places the reference solution, `?debug=run&t=5` runs it and skips ahead 5 s, `?debug=start&t=4`
  runs the current (empty) build, `?debug=peek` shows the hint ghosts, `?sel=0` selects a part,
  `?drag=0` shows the drag state, `?screen=title|map|finale` opens a screen.
- Screenshots (headless Edge): `msedge --headless --force-prefers-reduced-motion --screenshot=out.png --window-size=1280,800 file:///.../index.html?level=1`.
  - Headless windows are at least ~500 px wide, so check phone widths through a helper page
    with `<iframe style="width:390px">`.
  - Without `--force-prefers-reduced-motion` the shot lands in the middle of CSS animations
    (result sheet half slid in, stars missing).
  - Under `--virtual-time-budget` almost no animation frames run, so the game loop barely advances.
    To test real interaction, start Edge with `--remote-debugging-port`, serve the folder over
    http, and drive a same-origin iframe with synthetic `PointerEvent`s in real time.

## Structure
| File | Contents |
|---|---|
| `index.html`, `css/style.css` | Page, screens and layout (portrait, phone landscape, desktop) |
| `js/sim.js` | Physics, body kinds, power distribution, world setup, win check, placement rules, events (also runs in Node) |
| `js/parts.js` | Parts: size and collision shapes |
| `js/levels.js` | Level data including reference solutions |
| `js/render.js` | Canvas drawing: themes, parts, bodies, markers, particles |
| `js/game.js` | Input, tray, screens, progress and stars, tutorial, sound, effects, game loop |
| `assets/`, `manifest.webmanifest` | App icon (SVG + PNG), link preview image, web app manifest |
| `.github/workflows/pages.yml` | Tests and deploys to GitHub Pages |

All scripts attach to `globalThis.TM` (no modules, so `file://` works).

## Working rules
- Commit after every topical change; keep CLAUDE.md and SPEC.md up to date.
- Check every layout change at 360–390 px width and in phone landscape too.
- New levels need a `key` (never rename it, progress is stored under it) and a `solution`
  (used by the test, the hint ghosts, the title demo and the star par).
- Write all new text in English.

## Status
- 8 levels playable and solvable (the test checks all of them). Title screen, level map with
  stars and locks, result sheets, finale, tutorial, undo/reset, sound and effects are in.
  Progress and builds are stored in `localStorage` (keys in SPEC.md).
- Deployment: `.github/workflows/pages.yml` runs the tests and publishes the game on every push to
  `main` to https://ralf1108.github.io/TinkerClick/ (Pages source: GitHub Actions).
- Parts: ramp, conveyor belt, trampoline, fan, lamp, socket, switch, hamster wheel, basket, beam.
  Bodies: ball, heavy ball, balloon.
- Tuning levels: don't guess positions. Sample them with a Node script (build the world with
  `TM.buildWorld`, run `TM.step`, print the winning ranges), then put the reference solution in the
  middle of the winning range. Aim for at least ~90 % wins at ±4 px and note the ±10 px value in
  SPEC.md.
- Open: more levels and parts (rope, gear), real rotational physics for bodies (currently visual
  only), a real touch test on a device, offline support (service worker), translations.
