# TinkerClick

An original physics puzzle game for the browser (genre: chain-reaction machines).
Own name, own procedural graphics, own levels. **Not a remake of any existing game:**
the `binaries/` folder contains third-party game files. It is never unpacked or used and is
excluded from the repo via `.gitignore`.

GitHub: https://github.com/Ralf1108/TinkerClick (branch `main`, MIT license). In-game text,
docs and commit messages are in English; code comments and test output are still partly German. The README
screenshot is `docs/screenshot.png` (made with `?level=6&debug=run&t=4`).

Game rules, physics and data formats: see [SPEC.md](SPEC.md).

## Run and test
- Play: open `index.html` in a browser (no build, no server needed).
- Test: `node test/levels.test.js` (checks that every level stays unsolved without parts and that
  the reference solution wins; `--trace` prints the ball's path).
- Debug URLs: `?level=3` opens level 3, `?debug=solution` places the reference solution,
  `?debug=run&t=5` runs it and skips ahead 5 s (combinable: `?level=3&debug=run&t=3`).
- Screenshots (headless Edge): `msedge --headless --screenshot=out.png --window-size=1280,800 file:///.../index.html`.
  Note: headless windows are at least ~500 px wide, so check phone widths through a helper page
  with `<iframe style="width:390px">`.

## Structure
| File | Contents |
|---|---|
| `index.html`, `css/style.css` | Page and layout (portrait, phone landscape, desktop) |
| `js/sim.js` | Physics, body kinds, power distribution, world setup, win check, placement rules (also runs in Node) |
| `js/parts.js` | Parts: size and collision shapes |
| `js/levels.js` | Level data including reference solutions |
| `js/render.js` | Canvas drawing for all parts |
| `js/game.js` | Input (Pointer Events), part bin, level select, game loop |
| `.github/workflows/pages.yml` | Tests and deploys to GitHub Pages |

All scripts attach to `globalThis.TM` (no modules, so `file://` works).

## Working rules
- Commit after every topical change; keep CLAUDE.md and SPEC.md up to date.
- Check every layout change at 360–390 px width and in phone landscape too.
- New levels need a `solution` so the test can verify they are solvable.
- Write all new text in English.

## Status
- 6 levels playable and solvable (the test checks all of them). Level select at the top; solved
  levels are stored in `localStorage` (`tinkerclick.solved`, old key `kettenwerk.solved` is still
  read); the build per level is kept until the page reloads.
- Deployment: `.github/workflows/pages.yml` runs the tests and publishes `index.html`, `css/`, `js/`
  on every push to `main` to https://ralf1108.github.io/TinkerClick/ (Pages source: GitHub Actions).
- Parts: ramp, conveyor belt, trampoline, fan, lamp, socket, switch, hamster wheel, basket, beam.
  Bodies: ball, heavy ball, balloon.
- Tuning levels: don't guess positions. Sample them with a Node script (build the world with
  `TM.buildWorld`, run `TM.step`, print the winning ranges), then enter the reference solution.
- Open: main menu, sound, more parts (rope, gear), real rotational physics for bodies
  (currently visual only), a real touch test on a device.
