// TinkerClick – Leveldaten (eigene Entwuerfe)
// balls[0] ist der Zielkoerper fuer Korb-Level. win: 'basket' (Standard) oder 'lamp'.
(function (G) {
  'use strict';
  const T = (G.TM = G.TM || {});
  T.LEVELS = [
    {
      id: 1,
      title: 'Der erste Wurf',
      goal: 'Bring die rote Kugel in den Korb.',
      hint: 'Verlängere die Bahn mit den Rampen und lass das Förderband den Rest erledigen.',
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
      id: 2,
      title: 'Gegenwind',
      goal: 'Puste die Kugel vom Regal in den Korb.',
      hint: 'Der Ventilator läuft nur in Kabelreichweite der Steckdose. Sein Abstand zur Kugel bestimmt, wie weit sie fliegt.',
      balls: [{ x: 150, y: 139 }],
      fixed: [
        { type: 'beam', x1: 60, y1: 150, x2: 300, y2: 150 },
        { type: 'socket', x: 110, y: 90 },
        { type: 'basket', x: 470, y: 300 },
        { type: 'beam', x1: 470, y1: 328, x2: 470, y2: 384, t: 5 },
      ],
      inventory: { fan: 1, ramp: 1 },
      solution: [{ type: 'fan', x: 100, y: 132 }],
    },
    {
      id: 3,
      title: 'Schaltkreis',
      goal: 'Bring die rote Kugel in den Korb. Der Ventilator hat noch keinen Strom.',
      hint: 'Die schwere Kugel muss über die Schwelle auf den Schalter rollen.',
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
      id: 4,
      title: 'Hamsterkraft',
      goal: 'Bring die Lampe zum Leuchten.',
      win: 'lamp',
      hint: 'Wecke den Hamster mit der Kugel. Die Lampe braucht eine Steckdose in der Nähe.',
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
      id: 5,
      title: 'Auftrieb',
      goal: 'Bring die Lampe zum Leuchten. Der Ballon steckt unter dem Brett fest.',
      win: 'lamp',
      hint: 'Puste den Ballon unter dem Brett hervor und lenke ihn mit einer Rampe zum Schalter an der Decke.',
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
        { type: 'fan', x: 150, y: 266 },
        { type: 'ramp', x: 380, y: 120, flip: true },
      ],
    },
    {
      id: 6,
      title: 'Kettenreaktion',
      goal: 'Bring die rote Kugel in den Korb.',
      hint: 'Erst den Hamster wecken, dann pustet der Ventilator. Die schwere Kugel muss dafür nach links.',
      balls: [{ x: 410, y: 189 }, { x: 50, y: 70, kind: 'heavy' }],
      fixed: [
        { type: 'beam', x1: 24, y1: 96, x2: 190, y2: 130 },
        { type: 'hamster', x: 40, y: 370, id: 'ham' },
        { type: 'socket', x: 330, y: 150, src: 'ham' },
        { type: 'beam', x1: 360, y1: 200, x2: 500, y2: 200 },
        { type: 'basket', x: 580, y: 330 },
        { type: 'beam', x1: 580, y1: 358, x2: 580, y2: 384, t: 5 },
      ],
      inventory: { ramp: 2, fan: 1, trampoline: 1 },
      solution: [
        { type: 'ramp', x: 280, y: 220, flip: true },
        { type: 'fan', x: 316, y: 189 },
      ],
    },
  ];
})(typeof globalThis !== 'undefined' ? globalThis : this);
