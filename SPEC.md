# TinkerClick – Specification

## Gameplay
Each level shows an unfinished machine and a goal. The player drags parts from the bin onto the
board, presses Start and watches whether the chain reaction reaches the goal. Stop resets everything
to the build state; parts stay where they are and can still be changed.

## Board
- Logical size 640 × 400, y points down. Top of the floor at y = 392, walls left and right.
- The canvas scales to the window width; all game coordinates stay logical.
- Parts snap to a 2 px grid.

## Controls
| Action | Mouse/touch | Keyboard |
|---|---|---|
| Place part | drag from the bin onto the board | – |
| Move part | drag on the board | – |
| Select part | tap | – |
| Flip | "Flip" button | R |
| Remove | "Remove" button or drag back into the bin | Delete / Backspace |
| Start/Stop | button | Space |
| Show hint | "Hint" button (toggles the level's hint text) | – |
| Change level | number buttons at the top, "Next level" after a win | – |

On touch, a new part appears 30 px above the finger so it stays visible. Invalid positions (dashed
red) are rejected: new parts go back to the bin, moved parts jump back to where they were.

After a win an overlay shows "Solved!" with the time and the buttons "Next level" and
"Keep tinkering". Solved levels are marked in the level bar and stored in `localStorage`
(`tinkerclick.solved`; the old key `kettenwerk.solved` is still read). The build of each level is
kept until the page reloads.

## Physics (`js/sim.js`)
- Fixed time step 1/120 s with 2 substeps, gravity 600 px/s², speed limit 1500 px/s.
- Moving bodies are circles. Everything static is made of capsules (segment a–b with radius `t`).
  The board has a floor, two walls and a ceiling.
- Body–capsule collision: the body is pushed out, its normal velocity is reflected with `rest`
  (no bounce below 40 px/s so bodies come to rest), and `fric` (px/s²) brakes it along the surface
  relative to the belt speed `sv`.
- Body–body: impact with masses, restitution 0.6.
- Wind zones (fan): rectangle; the acceleration falls off linearly with distance to zero and is
  multiplied by the body's wind sensitivity.

### Body kinds (`TM.KINDS`)
| Kind | Radius | Gravity | Air drag | Mass | Wind |
|---|---|---|---|---|---|
| `ball` ball | 8 | 1 | 0 | 1 | 1 |
| `heavy` heavy ball | 10 | 1 | 0 | 4 | 0.4 |
| `balloon` balloon | 11 | −0.3 (rises) | 1.2 /s | 0.15 | 1.6 |

## Power
- **Sources** have an `id` and start switched off. The **switch** turns on as soon as a body touches
  it; the **hamster wheel** as soon as something hits the cage. Both stay on afterwards.
- **Sockets** belong to a source via `src` and are live when it is on. Without `src` they are always live.
- **Devices** (fan, lamp) connect automatically to the nearest socket within 120 px
  (`TM.POWER_RANGE`) and only run when it is live. The cable is drawn (yellow = live);
  a device with no socket in reach shows a red bolt in build mode.

## Win conditions (`level.win`)
- `'basket'` (default): body 0 stays in a basket's target zone for 0.4 s at less than 60 px/s.
- `'lamp'`: all lamps are lit for 0.4 s.

## Parts (`js/parts.js`)
| Type | Size | Behavior |
|---|---|---|
| `ramp` | 80 × 28 | slanted board sloping down to the right; flipped, to the left |
| `conveyor` conveyor belt | 96 × 14 | carries bodies to the right at 90 px/s; flipped, to the left; needs no power |
| `trampoline` | 52 × 22 | surface with restitution 0.92 |
| `fan` | 30 × 34 | needs power; blows 130 px to the right (1100 px/s² right in front); flipped, to the left |
| `lamp` | 20 × 30 | needs power; not an obstacle |
| `socket` | 18 × 18 | `src` = source; not an obstacle; fixed level part only |
| `switch` | 30 × 12 | source `id`; fixed level part only (drawn hanging near the ceiling) |
| `hamster` hamster wheel | 44 × 40 | source `id`; solid box; fixed level part only |
| `basket` | 56 × 40 | goal; fixed level part only |
| `beam` | free (`x1,y1,x2,y2,t`) | fixed level part only |

A placement is valid if the part lies fully inside the board, none of its capsules comes closer than
2 px to another one, and it does not touch any body at its start position.

## Level format (`js/levels.js`)
```js
{ id, title, goal, hint,
  win: 'basket' | 'lamp',               // optional, default 'basket'
  balls: [{ x, y, kind }],              // body 0 is the target body
  fixed: [{ type, ... }],               // fixed parts
  inventory: { ramp: 2, ... },          // available parts
  solution: [{ type, x, y, flip }] }    // reference solution for the test
```

## Levels
| No. | Title | Idea | Inventory | Reference solution |
|---|---|---|---|---|
| 1 | First Throw | extend the track to the basket | 2 ramps, conveyor belt, trampoline | 2 ramps + conveyor belt |
| 2 | Headwind | fan within cable reach; its distance sets how far the ball flies | fan, ramp | fan left of the ball |
| 3 | Circuit | guide the heavy ball over the bump onto the switch, then the fixed fan blows | 2 ramps, trampoline | 2 ramps |
| 4 | Hamster Power | wake the hamster with the ball, put the lamp near the socket (goal: lamp) | lamp, trampoline, ramp | trampoline + lamp |
| 5 | Lift-Off | blow the balloon out from under the board and steer it to the ceiling switch (goal: lamp) | fan, 2 ramps | fan + flipped ramp |
| 6 | Chain Reaction | heavy ball goes left to the hamster, the fan blows the red ball into the basket | 2 ramps, fan, trampoline | flipped ramp + fan |

Solutions other than the reference solution are allowed.

## Graphics
Everything is drawn in code (`js/render.js`); there are no image files: pegboard background,
wooden boards, blue trampoline, grey belt with yellow arrows, green fan, woven basket, red striped
ball, steel ball, purple balloon, socket with indicator light, switch with button, lamp with glow,
and a hamster wheel with a simply drawn hamster of our own (sleeping or running).

## Language
All in-game text is English (`index.html`, part names in `js/parts.js`, titles, goals and hints in
`js/levels.js`, status texts in `js/game.js`). There is no translation layer yet.

## Deployment
`.github/workflows/pages.yml` runs `node test/levels.test.js` on every push to `main` and, if it
passes, publishes `index.html`, `css/` and `js/` to GitHub Pages
(https://ralf1108.github.io/TinkerClick/). Pages source in the repo settings: GitHub Actions.
