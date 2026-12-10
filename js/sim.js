// TinkerClick – Physik und Simulation (laeuft im Browser und in Node)
(function (G) {
  'use strict';
  const T = (G.TM = G.TM || {});

  T.FIELD_W = 640;
  T.FIELD_H = 400;
  T.FLOOR_Y = 392; // Oberkante des Bodens
  T.GRAVITY = 600; // px/s^2
  T.DT = 1 / 120;
  T.POWER_RANGE = 120; // so weit reicht das Kabel einer Steckdose
  const SUBSTEPS = 2;
  const MAX_SPEED = 1500;

  // Koerperarten: g = Schwerkraftfaktor, drag = Luftwiderstand 1/s, wind = Windempfindlichkeit
  T.KINDS = {
    ball:    { r: 8,  g: 1,     drag: 0,   mass: 1,    wind: 1 },
    heavy:   { r: 10, g: 1,     drag: 0,   mass: 4,    wind: 0.4 },
    balloon: { r: 11, g: -0.3,  drag: 1.2, mass: 0.15, wind: 1.6 },
  };
  T.bodyOf = function (b) {
    const k = T.KINDS[b.kind || 'ball'];
    return { x: b.x, y: b.y, kind: b.kind || 'ball', r: b.r || k.r, g: k.g, drag: k.drag, mass: k.mass, wind: k.wind, vx: 0, vy: 0, rot: 0 };
  };

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  T.clamp = clamp;

  // Segment-Konstruktor: Kapsel von a nach b mit Radius t
  T.seg = function (ax, ay, bx, by, o) {
    o = o || {};
    return {
      ax, ay, bx, by,
      t: o.t === undefined ? 3 : o.t,            // Kapselradius
      rest: o.rest === undefined ? 0.3 : o.rest, // Rueckprall
      fric: o.fric === undefined ? 30 : o.fric,  // Reibungs-Verzoegerung px/s^2
      sv: o.sv || 0,                             // Oberflaechengeschwindigkeit (Foerderband)
      kind: o.kind || 'solid',
      trigger: o.trigger || null,                // Stromquelle, die bei Beruehrung anspringt
      part: o.part || null,                      // zugehoeriges Teil (fuer Effekte)
    };
  };

  function pointSegDist(px, py, s) {
    const dx = s.bx - s.ax, dy = s.by - s.ay;
    const L2 = dx * dx + dy * dy;
    const u = L2 ? clamp(((px - s.ax) * dx + (py - s.ay) * dy) / L2, 0, 1) : 0;
    return Math.hypot(px - (s.ax + dx * u), py - (s.ay + dy * u));
  }
  function cross(ax, ay, bx, by) { return ax * by - ay * bx; }
  function segsIntersect(p, q) {
    const d1 = cross(q.bx - q.ax, q.by - q.ay, p.ax - q.ax, p.ay - q.ay);
    const d2 = cross(q.bx - q.ax, q.by - q.ay, p.bx - q.ax, p.by - q.ay);
    const d3 = cross(p.bx - p.ax, p.by - p.ay, q.ax - p.ax, q.ay - p.ay);
    const d4 = cross(p.bx - p.ax, p.by - p.ay, q.bx - p.ax, q.by - p.ay);
    return d1 * d2 < 0 && d3 * d4 < 0;
  }
  T.segSegDist = function (p, q) {
    if (segsIntersect(p, q)) return 0;
    return Math.min(
      pointSegDist(p.ax, p.ay, q), pointSegDist(p.bx, p.by, q),
      pointSegDist(q.ax, q.ay, p), pointSegDist(q.bx, q.by, p));
  };

  function collideBallSeg(b, s, dt) {
    const dx = s.bx - s.ax, dy = s.by - s.ay;
    const L2 = dx * dx + dy * dy;
    const raw = L2 ? ((b.x - s.ax) * dx + (b.y - s.ay) * dy) / L2 : 0, u = clamp(raw, 0, 1);
    let nx = b.x - (s.ax + dx * u), ny = b.y - (s.ay + dy * u);
    let d = Math.hypot(nx, ny);
    const R = b.r + s.t;
    if (d >= R) return false;
    if (s.trigger && !s.trigger.on) { s.trigger.on = true; emit({ type: 'trigger', x: b.x, y: b.y, part: s.trigger.part }); }
    if (d < 1e-6) { nx = 0; ny = -1; d = 1e-6; } else { nx /= d; ny /= d; }
    b.x += nx * (R - d);
    b.y += ny * (R - d);
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
      if (vn < -70) emit({ type: 'hit', x: b.x - nx * b.r, y: b.y - ny * b.r, speed: -vn, kind: s.kind, body: b.kind, part: s.part });
      const e = -vn < 40 ? 0 : s.rest; // kleine Stoesse schlucken -> ruhiges Aufliegen
      b.vx -= (1 + e) * vn * nx;
      b.vy -= (1 + e) * vn * ny;
    }
    // Reibung entlang der Oberflaeche, relativ zur Bandgeschwindigkeit
    const tx = -ny, ty = nx;
    let svx = 0, svy = 0;
    // Das Band treibt nur auf der geraden Flaeche. An den runden Enden wuerde seine starke Reibung
    // den Koerper festhalten; dort gleitet er fast reibungsfrei weiter und fliegt ueber die Kante.
    const cap = s.sv && (raw < 0 || raw > 1);
    if (s.sv && L2 && !cap) { const L = Math.sqrt(L2); svx = (dx / L) * s.sv; svy = (dy / L) * s.sv; }
    const fric = cap ? 30 : s.fric;
    const vt = (b.vx - svx) * tx + (b.vy - svy) * ty;
    const dv = clamp(vt, -fric * dt, fric * dt);
    b.vx -= dv * tx;
    b.vy -= dv * ty;
    return true;
  }

  // Ereignisse fuer Ton und Effekte; die Simulation selbst haengt nicht davon ab
  let events = null;
  function emit(e) { if (events && events.length < 64) events.push(e); }

  function collideBalls(a, b) {
    let nx = b.x - a.x, ny = b.y - a.y;
    const d = Math.hypot(nx, ny), R = a.r + b.r;
    if (d >= R || d < 1e-6) return;
    nx /= d; ny /= d;
    const ia = 1 / a.mass, ib = 1 / b.mass, sum = ia + ib;
    a.x -= nx * (R - d) * ia / sum; a.y -= ny * (R - d) * ia / sum;
    b.x += nx * (R - d) * ib / sum; b.y += ny * (R - d) * ib / sum;
    const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (rel < 0) {
      if (rel < -70) emit({ type: 'hit', x: a.x + nx * a.r, y: a.y + ny * a.r, speed: -rel, kind: 'ball', body: a.kind });
      const j = (-(1 + 0.6) * rel) / sum;
      a.vx -= j * ia * nx; a.vy -= j * ia * ny;
      b.vx += j * ib * nx; b.vy += j * ib * ny;
    }
  }

  const LISTS = ['segs', 'fans', 'goals', 'sockets', 'lamps', 'sources'];
  // Alle Formen eines Teils (fehlende Listen werden leer ergaenzt)
  T.shapesOf = function (part) {
    const sh = T.PARTS[part.type].shapes(part);
    for (const k of LISTS) sh[k] = sh[k] || [];
    return sh;
  };

  T.buildWorld = function (level, placed) {
    const W = T.FIELD_W, F = T.FLOOR_Y;
    const world = {
      time: 0, won: false, winTimer: 0, restTimer: 0, events: [], winMode: level.win || 'basket',
      balls: level.balls.map(T.bodyOf),
      segs: [
        T.seg(-50, F + 20, W + 50, F + 20, { t: 20, fric: 60, kind: 'border' }), // Boden
        T.seg(-20, -2000, -20, F + 20, { t: 20, kind: 'border' }),              // linke Wand
        T.seg(W + 20, -2000, W + 20, F + 20, { t: 20, kind: 'border' }),        // rechte Wand
        T.seg(-50, -20, W + 50, -20, { t: 20, kind: 'border' }),                // Decke
      ],
      fans: [], goals: [], sockets: [], lamps: [], sources: [],
    };
    for (const p of level.fixed.concat(placed || [])) {
      const sh = T.shapesOf(p);
      for (const k of LISTS) world[k].push(...sh[k]);
    }
    T.updatePower(world);
    return world;
  };

  // Naechste Steckdose in Kabelreichweite (oder null)
  T.socketFor = function (world, x, y) {
    let best = null, bd = T.POWER_RANGE;
    for (const s of world.sockets) {
      const d = Math.hypot(s.x - x, s.y - y);
      if (d <= bd) { bd = d; best = s; }
    }
    return best;
  };
  // Strom verteilen: Quelle -> Steckdose -> Geraet in Reichweite
  T.updatePower = function (world) {
    for (const s of world.sockets) {
      s.live = !s.src || world.sources.some((q) => q.id === s.src && q.on);
    }
    for (const dev of world.fans.concat(world.lamps)) {
      dev.socket = T.socketFor(world, dev.px, dev.py);
      dev.on = !!(dev.socket && dev.socket.live);
    }
  };

  T.step = function (world, dt) {
    const h = dt / SUBSTEPS;
    events = world.events;
    for (let n = 0; n < SUBSTEPS; n++) {
      for (const b of world.balls) {
        b.vy += T.GRAVITY * b.g * h;
        if (b.drag) { const k = Math.max(0, 1 - b.drag * h); b.vx *= k; b.vy *= k; }
        for (const f of world.fans) {
          if (f.on && b.x > f.x && b.x < f.x + f.w && b.y > f.y && b.y < f.y + f.h) {
            const dist = f.dir > 0 ? b.x - f.x : f.x + f.w - b.x;
            b.vx += f.dir * f.acc * b.wind * (1 - dist / f.w) * h;
          }
        }
        const sp = Math.hypot(b.vx, b.vy);
        if (sp > MAX_SPEED) { b.vx *= MAX_SPEED / sp; b.vy *= MAX_SPEED / sp; }
        b.x += b.vx * h;
        b.y += b.vy * h;
        b.rot += (b.vx * h) / b.r;
        for (const s of world.segs) collideBallSeg(b, s, h);
      }
      for (let i = 0; i < world.balls.length; i++)
        for (let j = i + 1; j < world.balls.length; j++)
          collideBalls(world.balls[i], world.balls[j]);
    }
    world.time += dt;
    T.updatePower(world);

    let done = false;
    if (world.winMode === 'lamp') {          // alle Lampen leuchten
      done = world.lamps.length > 0 && world.lamps.every((l) => l.on);
    } else {                                 // Koerper 0 liegt ruhig in einem Korb
      const b = world.balls[0];
      for (const g of world.goals) {
        if (b.x > g.x && b.x < g.x + g.w && b.y > g.y && b.y < g.y + g.h &&
            Math.hypot(b.vx, b.vy) < 60) done = true;
      }
    }
    world.winTimer = done ? world.winTimer + dt : 0;
    // restTimer: wie lange schon alles still liegt (das Spiel bietet dann einen neuen Versuch an)
    let still = true;
    for (const b of world.balls) if (Math.hypot(b.vx, b.vy) > 6) still = false;
    world.restTimer = still ? world.restTimer + dt : 0;
    if (world.winTimer > 0.4) world.won = true;
  };

  // Darf das Teil hier liegen? (im Feld, keine Ueberschneidung mit anderen Teilen/Koerpern)
  T.validPlacement = function (level, placed, part, ignoreIndex) {
    const def = T.PARTS[part.type];
    if (part.x - def.w / 2 < 0 || part.x + def.w / 2 > T.FIELD_W) return false;
    if (part.y - def.h / 2 < 0 || part.y + def.h / 2 > T.FLOOR_Y) return false;
    const mine = T.shapesOf(part).segs;
    const others = level.fixed.concat(placed.filter((_, i) => i !== ignoreIndex));
    for (const o of others)
      for (const q of T.shapesOf(o).segs)
        for (const p of mine)
          if (T.segSegDist(p, q) < 2) return false;
    for (const b of level.balls)
      for (const p of mine)
        if (pointSegDist(b.x, b.y, p) < T.bodyOf(b).r + p.t + 1) return false;
    return true;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
