# TinkerClick

**[▶ Play it in your browser](https://ralf1108.github.io/TinkerClick/)**

A small physics puzzle game for the browser about building chain reactions.
Place ramps, conveyor belts, trampolines, fans and switches, press **Start**,
and watch your contraption roll the ball into the basket.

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

> The in-game text is currently in German.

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

## Roadmap

- Main menu and sound
- More parts (rope, gears)
- Real rotational physics for bodies
- English translation of the in-game text

## Deployment

Every push to `main` runs the level tests and then deploys the game to GitHub Pages
(`.github/workflows/pages.yml`). Only `index.html`, `css/` and `js/` are published.

## License

[MIT](LICENSE)
