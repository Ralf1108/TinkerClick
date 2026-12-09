// Kettenwerk – Spielablauf, Eingabe, Bauteilleiste
(function () {
  'use strict';
  const T = window.TM, R = T.Render;
  const $ = (id) => document.getElementById(id);
  const canvas = $('field'), ctx = canvas.getContext('2d');
  const level = T.LEVELS[0];
  const GRID = 2;

  let placed = [];        // vom Spieler gesetzte Teile {type,x,y,flip}
  let selected = -1;
  let running = false, world = null, acc = 0, last = 0;
  let drag = null;        // {part, index, ox, oy, ok, backup}
  let scale = 1;

  // ---------- Layout ----------
  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.width * dpr * T.FIELD_H / T.FIELD_W);
    scale = rect.width / T.FIELD_W;
  }
  window.addEventListener('resize', resize);

  // ---------- Bauteilleiste ----------
  const left = (type) => level.inventory[type] - placed.filter((p) => p.type === type).length;
  function buildBin() {
    const bin = $('bin'); bin.innerHTML = '';
    for (const type of Object.keys(level.inventory)) {
      const def = T.PARTS[type], n = left(type);
      const el = document.createElement('div');
      el.className = 'slot' + (n ? '' : ' empty');
      el.innerHTML = '<canvas width="128" height="72"></canvas><span></span><b></b>';
      el.querySelector('span').textContent = def.name;
      el.querySelector('b').textContent = n;
      const c = el.querySelector('canvas').getContext('2d');
      const s = Math.min(120 / def.w, 60 / def.h, 2);
      c.translate(64, 36); c.scale(s, s);
      R.part(c, { type, x: 0, y: 0 }, 0, false);
      el.addEventListener('pointerdown', (e) => {
        if (running || left(type) <= 0) return;
        e.preventDefault();
        const pos = fieldPos(e);
        startDrag({ type, x: 0, y: 0, flip: false }, -1, 0, e.pointerType === 'mouse' ? 0 : -30 / scale, pos);
      });
      bin.appendChild(el);
    }
  }

  // ---------- Eingabe ----------
  function fieldPos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale, cx: e.clientX, cy: e.clientY };
  }
  function hit(pos) {
    for (let i = placed.length - 1; i >= 0; i--) {
      const p = placed[i], d = T.PARTS[p.type];
      if (Math.abs(pos.x - p.x) <= d.w / 2 + 5 && Math.abs(pos.y - p.y) <= d.h / 2 + 5) return i;
    }
    return -1;
  }
  function startDrag(part, index, ox, oy, pos) {
    drag = { part, index, ox, oy, ok: false, backup: index >= 0 ? { x: part.x, y: part.y } : null };
    moveDrag(pos);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }
  function moveDrag(pos) {
    const d = T.PARTS[drag.part.type];
    const snap = (v) => Math.round(v / GRID) * GRID;
    const nx = snap(T.clamp(pos.x + drag.ox, d.w / 2, T.FIELD_W - d.w / 2));
    const ny = snap(T.clamp(pos.y + drag.oy, d.h / 2, T.FLOOR_Y - d.h / 2));
    drag.part.x = nx; drag.part.y = ny;
    drag.ok = T.validPlacement(level, placed, drag.part, drag.index);
  }
  function onMove(e) { if (drag) { e.preventDefault(); moveDrag(fieldPos(e)); } }
  function onUp(e) {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    if (!drag) return;
    const d = drag; drag = null;
    const overBin = e.type !== 'pointercancel' && !!document.elementFromPoint(e.clientX, e.clientY)?.closest('#bin');
    if (d.index < 0) {               // neues Teil aus der Leiste
      if (d.ok && !overBin) { placed.push(d.part); selected = placed.length - 1; }
    } else if (overBin) {            // zurueck in die Leiste
      placed.splice(d.index, 1); selected = -1;
    } else if (!d.ok) {              // ungueltig -> alte Position
      d.part.x = d.backup.x; d.part.y = d.backup.y;
    }
    refreshUi();
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (running) return;
    e.preventDefault();
    const pos = fieldPos(e), i = hit(pos);
    selected = i;
    if (i >= 0) startDrag(placed[i], i, placed[i].x - pos.x, placed[i].y - pos.y, pos);
    refreshUi();
  });

  function flipSelected() {
    const p = placed[selected];
    if (running || !p || !T.PARTS[p.type].flippable) return;
    p.flip = !p.flip;
    if (!T.validPlacement(level, placed, p, selected)) p.flip = !p.flip;
  }
  function removeSelected() {
    if (running || selected < 0) return;
    placed.splice(selected, 1); selected = -1; refreshUi();
  }
  function toggleRun() {
    running = !running;
    drag = null; acc = 0;
    world = running ? T.buildWorld(level, placed) : null;
    $('overlay').hidden = true;
    refreshUi();
  }
  $('run').addEventListener('click', toggleRun);
  $('flip').addEventListener('click', flipSelected);
  $('remove').addEventListener('click', removeSelected);
  $('again').addEventListener('click', toggleRun);
  $('hintBtn').addEventListener('click', () => { $('hint').hidden = !$('hint').hidden; });
  window.addEventListener('keydown', (e) => {
    if (e.key === ' ') { e.preventDefault(); toggleRun(); }
    else if (e.key === 'r' || e.key === 'R') flipSelected();
    else if (e.key === 'Delete' || e.key === 'Backspace') removeSelected();
  });

  function refreshUi() {
    const p = placed[selected];
    $('run').textContent = running ? '■ Stopp' : '▶ Start';
    $('run').classList.toggle('stop', running);
    $('flip').disabled = running || !p || !T.PARTS[p.type].flippable;
    $('remove').disabled = running || !p;
    document.body.classList.toggle('running', running);
    buildBin();
  }

  // ---------- Schleife ----------
  function frame(now) {
    const dt = Math.min((now - last) / 1000 || 0, 0.05); last = now;
    if (running && world) {
      acc += dt;
      while (acc >= T.DT) {
        T.step(world, T.DT); acc -= T.DT;
        if (world.won && $('overlay').hidden) {
          $('overlayText').textContent = 'Level ' + level.id + ' gelöst in ' + world.time.toFixed(1) + ' s.';
          $('overlay').hidden = false;
        }
      }
    }
    render(now / 1000);
    requestAnimationFrame(frame);
  }
  function render(clock) {
    const k = canvas.width / T.FIELD_W;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    R.background(ctx);
    const time = running ? world.time : 0;
    for (const p of level.fixed) R.part(ctx, p, time, running);
    placed.forEach((p, i) => {
      if (drag && drag.index === i) return;
      R.part(ctx, p, time, running);
      if (!running && i === selected) R.selection(ctx, p, true);
    });
    for (const b of running ? world.balls : level.balls.map((b) => ({ x: b.x, y: b.y, r: b.r || 8, rot: 0.6 })))
      R.ball(ctx, b);
    if (drag) {
      ctx.globalAlpha = drag.ok ? 0.9 : 0.55;
      R.part(ctx, drag.part, 0, false);
      ctx.globalAlpha = 1;
      R.selection(ctx, drag.part, drag.ok);
    }
  }

  // ---------- Start ----------
  $('goal').textContent = 'Level ' + level.id + ' – ' + level.title + ': ' + level.goal;
  $('hint').textContent = level.hint;
  const dbg = new URLSearchParams(location.search).get('debug');
  if (dbg) placed = level.solution.map((p) => Object.assign({}, p)); // ?debug=solution | run
  resize(); refreshUi();
  if (dbg === 'run') { // ?debug=run&t=5 spult die Simulation vor
    toggleRun();
    const t = +new URLSearchParams(location.search).get('t') || 0;
    for (let i = 0; i < t / T.DT && !world.won; i++) T.step(world, T.DT);
  }
  window.TMGame = { get placed() { return placed; }, get world() { return world; } };
  requestAnimationFrame(frame);
})();
