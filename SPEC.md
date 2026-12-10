# TinkerClick – Specification

## Gameplay
Each level shows an unfinished machine and a goal. The player drags parts from the tray onto the
board, presses Start and watches whether the chain reaction reaches the goal. Stop resets everything
to the build state; parts stay where they are and can still be changed.

## Screens (`js/game.js`, `index.html`)
| Screen | Contents |
|---|---|
| Title | Logo, Play/Continue (opens the first unsolved level), Levels, star total. The levels' reference solutions run by themselves in the background. |
| Level map | One tile per level with a preview, title and 0–3 stars. Open levels: every solved one plus the next two (`i <= solvedCount + 1`). |
| Play | Header (logo → title, level button → map, sound toggle, goal line), board, controls, tray. |
| Finale | Shown after "Finish" on the last level, with the star total. |

Without URL parameters the game starts on the title screen.

## Board
- Logical size 640 × 400, y points down. Top of the floor at y = 392, walls left and right.
- The canvas scales to the window width; all game coordinates stay logical.
- Parts snap to a 2 px grid. If the spot is invalid, the part settles on the nearest valid spot
  within 12 px (`settle` in `js/game.js`); only beyond that it is shown red and rejected.

## Controls
| Action | Mouse/touch | Keyboard |
|---|---|---|
| Place part | drag from the tray onto the board | – |
| Move part | drag on the board | – |
| Select part | tap (touch targets are at least ~44 CSS px) | – |
| Flip | round button next to the selected part | R |
| Remove | round button next to the part, or drag back into the tray | Delete / Backspace |
| Start/Stop | button | Space |
| Undo | "Undo" (up to 60 steps per level visit) | Ctrl+Z |
| Reset | "Reset" puts all parts back (can be undone) | – |
| Hint | "Hint" toggles the hint text; "Show me where the parts go" adds ghost parts | H |
| Leave | logo → title, level button → map | Esc (stop / close map) |

On touch, a new part appears 30 px above the finger. On small screens (scale < 0.8) a magnifier in
a corner of the board shows the dragged part enlarged.

Build-mode aids: sockets show their cable range while an electric part is selected or dragged
(green = this part is connected), fans show their wind zone, a red bolt marks a device without
power, an arrow marks the basket and a ring marks the lamp when it is the goal. Tapping a fixed
part explains that it is bolted down; fixed beams have metal screws.

Feedback: a toast explains rejected actions (no room, cannot flip, fixed part).

### Tutorial
- Level 1, nothing placed, not solved yet: a finger dot shows the drag from the tray to a ghost of
  the reference position.
- The Start button pulses until the player has started a machine once (`tinkerclick.ran`).
- Level 2 (`wrong-way`): the flip button pulses while the selected belt is not flipped.

### Result
- **Win:** confetti and sparks at the goal; after 1.1 s a sheet slides in at the bottom of the board
  (the scene stays visible) with stars, time, part count and "Next level" / "Keep tinkering"
  ("Finish" on the last level).
- **Stars:** 1 for solving, +1 without "Show me where the parts go", +1 for using at most as many
  parts as the reference solution. The best result per level is kept.
- **Fail:** if nothing has moved for 1.3 s (`world.restTimer`) or after 30 s, a sheet offers
  "Try again" (back to build mode) and "Hint".

### Storage (`localStorage`)
| Key | Contents |
|---|---|
| `tinkerclick.progress` | `{ levelKey: { stars, time } }` |
| `tinkerclick.builds` | `{ levelKey: [parts] }`, the player's build per level (validated on load) |
| `tinkerclick.mute`, `tinkerclick.ran` | sound off, tutorial pulse done |

The old keys `tinkerclick.solved` / `kettenwerk.solved` (lists of level numbers from the 6-level
version) are migrated to one star each.

## Physics (`js/sim.js`)
- Fixed time step 1/120 s with 2 substeps, gravity 600 px/s², speed limit 1500 px/s.
- Moving bodies are circles. Everything static is made of capsules (segment a–b with radius `t`).
  The board has a floor, two walls and a ceiling.
- Body–capsule collision: the body is pushed out, its normal velocity is reflected with `rest`
  (no bounce below 40 px/s so bodies come to rest), and `fric` (px/s²) brakes it along the surface
  relative to the belt speed `sv`.
- A conveyor belt only drives and grips on its straight run. On its rounded ends it acts like a
  smooth surface (friction 30), so bodies leave the belt at belt speed and fly over the edge
  instead of sticking to the end.
- Body–body: impact with masses, restitution 0.6.
- Wind zones (fan): rectangle; the acceleration falls off linearly with distance to zero and is
  multiplied by the body's wind sensitivity.
- `world.events` collects `hit` (impact above 70 px/s) and `trigger` (a source switched on) for
  sound and effects. The simulation never reads them; at most 64 are kept until the game drains them.
- `world.restTimer` counts how long all bodies have been slower than 6 px/s.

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
  (`TM.POWER_RANGE`) and only run when it is live. The cable is drawn (yellow with moving dashes =
  live).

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
| `hamster` hamster wheel | 58 × 54 | source `id`; solid box; fixed level part only |
| `basket` | 56 × 40 | goal; fixed level part only |
| `beam` | free (`x1,y1,x2,y2,t`) | fixed level part only |

A placement is valid if the part lies fully inside the board, none of its capsules comes closer than
2 px to another one, and it does not touch any body at its start position.

## Level format (`js/levels.js`)
```js
{ key,                                  // stable id for saved progress; never rename
  title, goal, hint,
  win: 'basket' | 'lamp',               // optional, default 'basket'
  balls: [{ x, y, kind }],              // body 0 is the target body
  fixed: [{ type, ... }],               // fixed parts
  inventory: { ramp: 2, ... },          // available parts
  solution: [{ type, x, y, flip }] }    // reference solution: test, hint ghosts, title demo, star par
```
`id` (1…n) is assigned from the order in the file.

## Levels
"±10 px" is the share of random builds that still win when every part of the reference solution is
moved by up to 10 px (measured with a Node script, 200 samples).

| No. | Key | Idea | Inventory | Reference solution | ±10 px |
|---|---|---|---|---|---|
| 1 | `roll-in` Roll In | one ramp under the drop | ramp | ramp | 98 % |
| 2 | `wrong-way` Wrong Way | catch the ball with the belt and flip it | conveyor belt | flipped belt | 100 % |
| 3 | `first-throw` First Throw | extend the track to the basket | 2 ramps, conveyor belt, trampoline | 2 ramps + belt | 87 % |
| 4 | `headwind` Headwind | fan on the shelf within cable reach; a backboard catches long shots | fan, ramp | fan left of the ball | 60 % |
| 5 | `circuit` Circuit | heavy ball over the bump onto the switch, then the fixed fan blows | 2 ramps, trampoline | 2 ramps | 91 % |
| 6 | `hamster-power` Hamster Power | wake the hamster with the ball, lamp near the socket (goal: lamp) | lamp, trampoline, ramp | trampoline + lamp | 87 % |
| 7 | `lift-off` Lift-Off | blow the balloon out and steer it to the ceiling switch (goal: lamp) | fan, 2 ramps | fan + flipped ramp | 98 % |
| 8 | `chain-reaction` Chain Reaction | heavy ball to the hamster, the fan blows the red ball into the basket | 2 ramps, fan, trampoline | flipped ramp + fan | 100 % |

In the game the number for level 4 is effectively higher, because the fan settles on the
nearest valid spot on the shelf. Solutions other than the reference solution are allowed.

## Graphics (`js/render.js`)
Everything is drawn in code; the only image files are the app icon and the link preview in
`assets/`. Four workshop color themes (`Render.THEMES`, two levels each): gradient pegboard wall with
faint gears, plank floor. The background is cached per theme and canvas size. Parts have drop
shadows; fixed beams carry screws; the fan has a rotor cage, the hamster wheel a hamster of our own
(sleeping with rising z's, or running), the bodies have faces whose eyes follow their motion.
Effects: dust on impact, sparks on switches, confetti on a win, a squashing trampoline.

## Sound (`js/game.js`, `Snd`)
Short synthesized WebAudio tones, no audio files: place, remove, flip, deny, start, stop, impacts
(by surface and body), source switched on, win jingle, stars, fail. The header button mutes it.

## Language
All in-game text is English (`index.html`, part names in `js/parts.js`, titles, goals and hints in
`js/levels.js`, status texts in `js/game.js`). There is no translation layer yet.

## Deployment
`.github/workflows/pages.yml` runs `node test/levels.test.js` on every push to `main` and, if it
passes, publishes `index.html`, `manifest.webmanifest`, `css/`, `js/` and `assets/` to GitHub Pages
(https://ralf1108.github.io/TinkerClick/). Pages source in the repo settings: GitHub Actions.
