// TinkerClick – Bauteile: Abmessungen und Kollisionsformen
(function (G) {
  'use strict';
  const T = (G.TM = G.TM || {});
  const seg = (...a) => T.seg(...a);
  // Kasten aus vier Segmenten
  const box = (l, t, r, b, o) => [seg(l, t, r, t, o), seg(r, t, r, b, o), seg(r, b, l, b, o), seg(l, b, l, t, o)];

  T.PARTS = {
    // Freier Balken, nur fuer feste Levelteile (x1,y1,x2,y2)
    beam: {
      name: 'Beam', w: 0, h: 0,
      shapes: (p) => ({ segs: [seg(p.x1, p.y1, p.x2, p.y2, { t: p.t || 3, kind: 'wood' })] }),
    },
    // Schraege Rampe; flip = faellt nach links ab
    ramp: {
      name: 'Ramp', w: 80, h: 28, flippable: true,
      shapes: (p) => {
        const d = p.flip ? -1 : 1;
        return { segs: [seg(p.x - 37 * d, p.y - 10, p.x + 37 * d, p.y + 10, { kind: 'wood' })] };
      },
    },
    // Trampolin: federnde Flaeche oben
    trampoline: {
      name: 'Trampoline', w: 52, h: 22,
      shapes: (p) => ({
        segs: [seg(p.x - 21, p.y - 6, p.x + 21, p.y - 6, { t: 3, rest: 0.92, fric: 10, kind: 'bouncy', part: p })],
      }),
    },
    // Foerderband (Federwerk, braucht keinen Strom): traegt nach rechts (flip = links)
    conveyor: {
      name: 'Conveyor belt', w: 96, h: 14, flippable: true,
      shapes: (p) => ({
        segs: [seg(p.x - 41, p.y, p.x + 41, p.y, { t: 7, rest: 0.1, fric: 2000, sv: p.flip ? -90 : 90, kind: 'belt' })],
      }),
    },
    // Ventilator: braucht Strom; blaest nach rechts (flip = links)
    fan: {
      name: 'Fan', w: 30, h: 34, flippable: true, electric: true,
      shapes: (p) => {
        const l = p.x - 13, r = p.x + 13, reach = 130, dir = p.flip ? -1 : 1;
        return {
          segs: box(l, p.y - 15, r, p.y + 15, { t: 2, kind: 'hidden' }),
          fans: [{ x: dir > 0 ? r + 2 : l - 2 - reach, y: p.y - 18, w: reach, h: 36, dir, acc: 1100, px: p.x, py: p.y, part: p }],
        };
      },
    },
    // Lampe: braucht Strom; leuchtet nur, kein Hindernis
    lamp: {
      name: 'Lamp', w: 20, h: 30, electric: true,
      shapes: (p) => ({ lamps: [{ px: p.x, py: p.y, part: p }] }),
    },
    // Steckdose: versorgt Geraete im Umkreis. src = Kennung der Quelle; ohne src immer an
    socket: {
      name: 'Socket', w: 18, h: 18,
      shapes: (p) => ({ sockets: [{ x: p.x, y: p.y, src: p.src || null, part: p }] }),
    },
    // Schalter: springt an, sobald ihn ein Koerper beruehrt, und bleibt an
    switch: {
      name: 'Switch', w: 30, h: 12,
      shapes: (p) => {
        const src = { id: p.id, on: false, part: p };
        return { sources: [src], segs: [seg(p.x - 12, p.y, p.x + 12, p.y, { t: 4, rest: 0.1, fric: 200, kind: 'hidden', trigger: src })] };
      },
    },
    // Hamsterrad: der Hamster schlaeft, bis etwas an den Kaefig stoesst; dann laeuft er und liefert Strom
    hamster: {
      name: 'Hamster wheel', w: 58, h: 54,
      shapes: (p) => {
        const src = { id: p.id, on: false, part: p };
        return { sources: [src], segs: box(p.x - 27, p.y - 25, p.x + 27, p.y + 25, { t: 2, rest: 0.2, kind: 'hidden', trigger: src }) };
      },
    },
    // Zielkorb
    basket: {
      name: 'Basket', w: 56, h: 40,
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
