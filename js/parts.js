// Kettenwerk – Bauteile: Abmessungen und Kollisionsformen
(function (G) {
  'use strict';
  const T = (G.TM = G.TM || {});
  const seg = (...a) => T.seg(...a);

  T.PARTS = {
    // Freier Balken, nur fuer feste Levelteile (x1,y1,x2,y2)
    beam: {
      name: 'Balken', w: 0, h: 0,
      shapes: (p) => ({ segs: [seg(p.x1, p.y1, p.x2, p.y2, { t: p.t || 3, kind: 'wood' })] }),
    },
    // Schraege Rampe; flip = faellt nach links ab
    ramp: {
      name: 'Rampe', w: 80, h: 28, flippable: true,
      shapes: (p) => {
        const d = p.flip ? -1 : 1;
        return { segs: [seg(p.x - 37 * d, p.y - 10, p.x + 37 * d, p.y + 10, { kind: 'wood' })] };
      },
    },
    // Trampolin: federnde Flaeche oben
    trampoline: {
      name: 'Trampolin', w: 52, h: 22,
      shapes: (p) => ({
        segs: [seg(p.x - 21, p.y - 6, p.x + 21, p.y - 6, { t: 3, rest: 0.92, fric: 10, kind: 'bouncy' })],
      }),
    },
    // Foerderband: traegt Kugeln nach rechts (flip = links)
    conveyor: {
      name: 'Förderband', w: 96, h: 14, flippable: true,
      shapes: (p) => ({
        segs: [seg(p.x - 41, p.y, p.x + 41, p.y, { t: 7, rest: 0.1, fric: 2000, sv: p.flip ? -90 : 90, kind: 'belt' })],
      }),
    },
    // Ventilator: blaest nach rechts (flip = links)
    fan: {
      name: 'Ventilator', w: 30, h: 34, flippable: true,
      shapes: (p) => {
        const l = p.x - 13, r = p.x + 13, t = p.y - 15, b = p.y + 15, o = { t: 2, kind: 'hidden' };
        const reach = 130, dir = p.flip ? -1 : 1;
        return {
          segs: [seg(l, t, r, t, o), seg(r, t, r, b, o), seg(r, b, l, b, o), seg(l, b, l, t, o)],
          fans: [{ x: dir > 0 ? r + 2 : l - 2 - reach, y: p.y - 18, w: reach, h: 36, dir, acc: 1100 }],
        };
      },
    },
    // Zielkorb
    basket: {
      name: 'Korb', w: 56, h: 40,
      shapes: (p) => {
        const l = p.x - 26, r = p.x + 26, t = p.y - 18, b = p.y + 18, o = { t: 2, rest: 0.15, fric: 300, kind: 'hidden' };
        return {
          segs: [seg(l, t, l, b, o), seg(l, b, r, b, o), seg(r, b, r, t, o)],
          goals: [{ x: l, y: p.y - 8, w: 52, h: 26 }],
        };
      },
    },
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
