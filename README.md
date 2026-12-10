# TinkerClick

**[▶ Play it in your browser](https://ralf1108.github.io/TinkerClick/)**

A browser physics puzzle about building chain reactions: place ramps, fans and switches,
press **Start** and watch the ball find its way. No install needed.

Every level is an unfinished machine. Drag the missing parts onto the board, wire fans and lamps
to a socket, wake up the hamster, and get the red ball into the basket or make the lamp light up.

![TinkerClick screenshot: level 8 with a hamster wheel, a fan, ramps and a basket](docs/screenshot.png)

## Features

- **8 handcrafted levels**, each checked by an automated test to make sure it can be solved
- **Gentle start:** an animated tutorial, forgiving placement (parts settle into the nearest free spot) and two-step hints
- **Stars:** up to three per level, for solving it, for not peeking at the solution and for using few parts
- **Title screen, level map and sound**, with all sounds synthesized in the browser
- **Parts:** ramp, conveyor belt, trampoline, fan, lamp, socket, switch, hamster wheel, basket and beam
- **Objects:** ball, heavy ball and balloon. Each one has its own weight and bounce
- **Power:** connect sockets, switches and fans to make electrical chain reactions
- **Runs anywhere:** a single HTML page with no build step, no server and no dependencies
- **Mobile friendly:** works with touch input in portrait and landscape
- Progress and your builds are saved in the browser (`localStorage`)
- All graphics are drawn procedurally on a `<canvas>`

## Play

Play online at **https://ralf1108.github.io/TinkerClick/** or open `index.html` in any modern
browser. No install needed.

1. Press **Play**, or pick a level on the level map.
2. Drag parts from the tray below the board onto it.
3. Tap a part to **flip** or **remove** it with the round buttons next to it.
4. Press **Start** to run the machine. Stuck? Try **Hint**.
5. Press **Stop** to go back to building. Your parts stay where they are, so you can keep tinkering.

### Controls

| Action | Mouse / touch | Keyboard |
|---|---|---|
| Place a part | Drag it from the tray onto the board | – |
| Move a part | Drag it on the board | – |
| Flip a part | Select it, then the flip button next to it | `R` |
| Remove a part | The ✕ button next to it, or drag it back into the tray | `Delete` / `Backspace` |
| Start / stop | **Start** / **Stop** | `Space` |
| Undo | **Undo** | `Ctrl+Z` |
| Hint | **Hint** | `H` |

Parts settle into the nearest free spot. Positions with no room nearby are shown with a dashed red
outline and are not accepted.

### Levels

| # | Title | Goal |
|---|---|---|
| 1 | Roll In | Put one ramp where the ball lands |
| 2 | Wrong Way | Catch the ball with a conveyor belt and flip it |
| 3 | First Throw | Extend the track so the ball reaches the basket |
| 4 | Headwind | Blow the ball off the shelf with a fan |
| 5 | Circuit | Roll the heavy ball onto a switch to power the fan |
| 6 | Hamster Power | Wake the hamster and light the lamp |
| 7 | Lift-Off | Free the balloon and steer it to the ceiling switch |
| 8 | Chain Reaction | Combine it all: hamster, fan, ball and basket |

### Debug URLs

| URL parameter | Effect |
|---|---|
| `?level=3` | Opens level 3 |
| `?debug=solution` | Places the reference solution |
| `?debug=run&t=5` | Runs the reference solution and skips ahead 5 seconds |
| `?screen=map` | Opens a screen directly (`title`, `map`, `finale`) |

The parameters can be combined, for example `index.html?level=3&debug=run&t=3`.

## Tests

The physics simulation also runs in Node.js. The level test checks for every level that it
is *not* solved without parts and that the reference solution places validly and wins:

```sh
node test/levels.test.js          # run all level checks
node test/levels.test.js --trace  # also print the ball's path
```

## Project structure

| File | Purpose |
|---|---|
| `index.html`, `css/style.css` | Page and responsive layout |
| `js/sim.js` | Physics, power distribution, world setup, win check (browser + Node) |
| `js/parts.js` | Part sizes and collision shapes |
| `js/levels.js` | Level data including reference solutions |
| `js/render.js` | Canvas drawing: themes, parts, bodies, effects |
| `js/game.js` | Input (Pointer Events), tray, screens, stars, tutorial, sound, game loop |
| `assets/`, `manifest.webmanifest` | App icon, link preview image, web app manifest |
| `test/levels.test.js` | Solvability test for all levels |

All scripts attach to `globalThis.TM` instead of using ES modules, so the game also works
from `file://`.

Rules, physics constants, parts and the level format are documented in [SPEC.md](SPEC.md).

## Roadmap

- More parts (rope, gears)
- Offline support and translations
- Real rotational physics for bodies
- More levels

## Deployment

Every push to `main` runs the level tests and then deploys the game to GitHub Pages
(`.github/workflows/pages.yml`). Only `index.html`, `manifest.webmanifest`, `css/`, `js/` and `assets/` are published.

## License

[MIT](LICENSE)
