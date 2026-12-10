// TinkerClick – Leveldaten (eigene Entwuerfe)
// balls[0] ist der Zielkoerper fuer Korb-Level. win: 'basket' (Standard) oder 'lamp'.
// key ist die stabile Kennung fuer den Spielstand; id ist nur die Reihenfolge.
// hint: Stufe 1 (Idee). Stufe 2 zeigt im Spiel die Referenzloesung als Geisterteile.
(function (G) {
  'use strict';
  const T = (G.TM = G.TM || {});
  T.LEVELS = [
    {
      key: 'roll-in',
      title: 'Roll In',
      goal: 'Get the red ball into the basket.',
      hint: 'The ball rolls off the board and drops. Put the ramp where it lands, so it rolls on towards the basket.',
      balls: [{ x: 60, y: 96 }],
      fixed: [
        { type: 'beam', x1: 30, y1: 120, x2: 230, y2: 160 },
        { type: 'basket', x: 440, y: 300 },
        { type: 'beam', x1: 440, y1: 328, x2: 440, y2: 384, t: 5 },
      ],
      inventory: { ramp: 1 },
      solution: [{ type: 'ramp', x: 300, y: 200 }],
    },
    {
      key: 'wrong-way',
      title: 'Wrong Way',
      goal: 'Get the red ball into the basket. It rolls the wrong way!',
      hint: 'Catch the ball with the conveyor belt. Select the belt and flip it so it runs to the left.',
      balls: [{ x: 392, y: 70 }],
      fixed: [
        { type: 'beam', x1: 370, y1: 90, x2: 440, y2: 102 },
        { type: 'basket', x: 400, y: 330 },
        { type: 'beam', x1: 400, y1: 358, x2: 400, y2: 384, t: 5 },
      ],
      inventory: { conveyor: 1 },
      solution: [{ type: 'conveyor', x: 458, y: 180, flip: true }],
    },
    {
      key: 'first-throw',
      title: 'First Throw',
      goal: 'Get the red ball into the basket.',
      hint: 'Extend the track with the ramps and let the conveyor belt do the rest.',
      balls: [{ x: 50, y: 70 }],
      fixed: [
        { type: 'beam', x1: 24, y1: 96, x2: 190, y2: 130 },
        { type: 'basket', x: 500, y: 270 },
        { type: 'beam', x1: 500, y1: 298, x2: 500, y2: 384, t: 5 },
      ],
      inventory: { ramp: 2, conveyor: 1, trampoline: 1 },
      solution: [
        { type: 'ramp', x: 240, y: 156 },
        { type: 'ramp', x: 320, y: 184 },
        { type: 'conveyor', x: 436, y: 210 },
      ],
    },
    {
      key: 'headwind',
      title: 'Headwind',
      goal: 'Blow the ball off the shelf into the basket.',
      hint: 'The fan only runs within cable reach of the socket. Stand it on the shelf, left of the ball.',
      balls: [{ x: 150, y: 139 }],
      fixed: [
        { type: 'beam', x1: 60, y1: 150, x2: 300, y2: 150 },
        { type: 'socket', x: 110, y: 90 },
        { type: 'basket', x: 470, y: 300 },
        { type: 'beam', x1: 470, y1: 328, x2: 470, y2: 384, t: 5 },
        { type: 'beam', x1: 501, y1: 200, x2: 501, y2: 280 },
      ],
      inventory: { fan: 1, ramp: 1 },
      solution: [{ type: 'fan', x: 104, y: 128 }],
    },
    {
      key: 'circuit',
      title: 'Circuit',
      goal: 'Get the red ball into the basket. The fan has no power yet.',
      hint: 'The heavy ball has to roll over the bump onto the switch.',
      balls: [{ x: 390, y: 109 }, { x: 330, y: 205, kind: 'heavy' }],
      fixed: [
        { type: 'beam', x1: 290, y1: 120, x2: 480, y2: 120 },
        { type: 'fan', x: 466, y: 100, flip: true },
        { type: 'socket', x: 540, y: 90, src: 'sw' },
        { type: 'beam', x1: 310, y1: 222, x2: 400, y2: 238 },
        { type: 'beam', x1: 540, y1: 372, x2: 540, y2: 388, t: 4 },
        { type: 'switch', x: 600, y: 388, id: 'sw' },
        { type: 'basket', x: 150, y: 300 },
        { type: 'beam', x1: 150, y1: 328, x2: 150, y2: 384, t: 5 },
      ],
      inventory: { ramp: 2, trampoline: 1 },
      solution: [
        { type: 'ramp', x: 446, y: 268 },
        { type: 'ramp', x: 526, y: 296 },
      ],
    },
    {
      key: 'hamster-power',
      title: 'Hamster Power',
      goal: 'Make the lamp light up.',
      win: 'lamp',
      hint: 'Wake the hamster with the ball. The lamp needs a socket nearby.',
      balls: [{ x: 50, y: 70 }],
      fixed: [
        { type: 'beam', x1: 24, y1: 96, x2: 190, y2: 130 },
        { type: 'hamster', x: 500, y: 170, id: 'ham' },
        { type: 'socket', x: 570, y: 60, src: 'ham' },
      ],
      inventory: { lamp: 1, trampoline: 1, ramp: 1 },
      solution: [
        { type: 'trampoline', x: 340, y: 370 },
        { type: 'lamp', x: 520, y: 60 },
      ],
    },
    {
      key: 'lift-off',
      title: 'Lift-Off',
      goal: 'Make the lamp light up. The balloon is stuck under the board.',
      win: 'lamp',
      hint: 'Blow the balloon out from under the board and guide it with a ramp to the switch on the ceiling.',
      balls: [{ x: 200, y: 265, kind: 'balloon' }],
      fixed: [
        { type: 'beam', x1: 170, y1: 250, x2: 290, y2: 250 },
        { type: 'socket', x: 90, y: 330 },
        { type: 'switch', x: 470, y: 6, id: 'top' },
        { type: 'socket', x: 560, y: 150, src: 'top' },
        { type: 'lamp', x: 560, y: 220 },
      ],
      inventory: { fan: 1, ramp: 2 },
      solution: [
        { type: 'fan', x: 134, y: 264 },
        { type: 'ramp', x: 380, y: 120, flip: true },
      ],
    },
    {
      key: 'chain-reaction',
      title: 'Chain Reaction',
      goal: 'Get the red ball into the basket.',
      hint: 'Wake the hamster first, then the fan starts blowing. For that, the heavy ball has to go left.',
      balls: [{ x: 410, y: 189 }, { x: 50, y: 70, kind: 'heavy' }],
      fixed: [
        { type: 'beam', x1: 24, y1: 96, x2: 190, y2: 130 },
        { type: 'hamster', x: 44, y: 364, id: 'ham' },
        { type: 'socket', x: 330, y: 150, src: 'ham' },
        { type: 'beam', x1: 360, y1: 200, x2: 500, y2: 200 },
        { type: 'basket', x: 580, y: 330 },
        { type: 'beam', x1: 580, y1: 358, x2: 580, y2: 384, t: 5 },
      ],
      inventory: { ramp: 2, fan: 1, trampoline: 1 },
      solution: [
        { type: 'ramp', x: 280, y: 230, flip: true },
        { type: 'fan', x: 316, y: 184 },
      ],
    },
  ];
  T.LEVELS.forEach((l, i) => { l.id = i + 1; });
})(typeof globalThis !== 'undefined' ? globalThis : this);
