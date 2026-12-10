# TinkerClick

**[▶ Play it in your browser](https://ralf1108.github.io/TinkerClick/)**

A browser physics puzzle about building chain reactions: place ramps, fans and switches,
press **Start** and watch the ball find its way. No install needed.

Every level is an unfinished machine. Drag the missing parts onto the board, wire fans and lamps
to a socket, wake up the hamster, and get the red ball into the basket or make the lamp light up.

![TinkerClick screenshot: level 6 with a fan, a socket, ramps and a basket](docs/screenshot.png)

## Features

- **6 handcrafted levels**, each checked by an automated test to make sure it can be solved
- **Parts:** ramp, conveyor belt, trampoline, fan, lamp, socket, switch, hamster wheel, basket and beam
- **Objects:** ball, heavy ball and balloon. Each one has its own weight and bounce
- **Power:** connect sockets, switches and fans to make electrical chain reactions
- **Runs anywhere:** a single HTML page with no build step, no server and no dependencies
- **Mobile friendly:** works with touch input in portrait and landscape
- Progress is saved in the browser (`localStorage`)
- All graphics are drawn procedurally on a `<canvas>`

## Play

Play online at **https://ralf1108.github.io/TinkerClick/** or open `index.html` in any modern
browser. No install needed.

1. Pick a level at the top.
2. Drag parts from the bin below the playfield onto the board.
3. Select a part to **flip** or **remove** it.
4. Press **▶ Start** to run the machine. Stuck? Try **? Hint**.
5. Press **■ Stop** to reset the machine. Your parts stay where they are, so you can keep tinkering.

### Controls

| Action | Mouse / touch | Keyboard |
|---|---|---|
| Place a part | Drag it from the bin onto the board | – |
| Move a part | Drag it on the board | – |
| Flip a part | Select it, then **⇄ Flip** | `R` |
| Remove a part | **✕ Remove**, or drag it back into the bin | `Delete` / `Backspace` |
| Start / stop | **▶ Start** / **■ Stop** | `Space` |

Invalid positions are shown with a dashed red outline and are not accepted.

### Levels

| # | Title | Goal |
|---|---|---|
| 1 | First Throw | Extend the track so the ball reaches the basket |
| 2 | Headwind | Blow the ball off the shelf with a fan |
| 3 | Circuit | Roll the heavy ball onto a switch to power the fan |
| 4 | Hamster Power | Wake the hamster and light the lamp |
| 5 | Lift-Off | Free the balloon and steer it to the ceiling switch |
| 6 | Chain Reaction | Combine it all: hamster, fan, ball and basket |

### Debug URLs

| URL parameter | Effect |
|---|---|
| `?level=3` | Opens level 3 |
| `?debug=solution` | Places the reference solution |
| `?debug=run&t=5` | Runs the reference solution and skips ahead 5 seconds |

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
| `js/render.js` | Canvas drawing for all parts |
| `js/game.js` | Input (Pointer Events), part bin, level select, game loop |
| `test/levels.test.js` | Solvability test for all levels |

All scripts attach to `globalThis.TM` instead of using ES modules, so the game also works
from `file://`.

Rules, physics constants, parts and the level format are documented in [SPEC.md](SPEC.md).

## Roadmap

- Main menu and sound
- More parts (rope, gears)
- Real rotational physics for bodies
- More levels

## Deployment

Every push to `main` runs the level tests and then deploys the game to GitHub Pages
(`.github/workflows/pages.yml`). Only `index.html`, `css/` and `js/` are published.

## License

[MIT](LICENSE)
