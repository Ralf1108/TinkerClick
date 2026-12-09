// Kettenwerk – Leveldaten (eigene Entwuerfe)
(function (G) {
  'use strict';
  const T = (G.TM = G.TM || {});
  T.LEVELS = [
    {
      id: 1,
      title: 'Der erste Wurf',
      goal: 'Bring die rote Kugel in den Korb.',
      hint: 'Verlängere die Bahn mit den Rampen und lass das Förderband den Rest erledigen.',
      balls: [{ x: 50, y: 70, r: 8 }],
      fixed: [
        { type: 'beam', x1: 24, y1: 96, x2: 190, y2: 130 },
        { type: 'basket', x: 500, y: 270 },
        { type: 'beam', x1: 500, y1: 298, x2: 500, y2: 384, t: 5 },
      ],
      inventory: { ramp: 2, conveyor: 1, trampoline: 1, fan: 1 },
      // Referenzloesung fuer Tests (?debug=solution)
      solution: [
        { type: 'ramp', x: 240, y: 156 },
        { type: 'ramp', x: 320, y: 184 },
        { type: 'conveyor', x: 436, y: 210 },
      ],
    },
  ];
})(typeof globalThis !== 'undefined' ? globalThis : this);
