// TinkerClick – Spielablauf, Eingabe, Bauteilleiste, Screens, Ton und Effekte
(function () {
  'use strict';
  const T = window.TM, R = T.Render;
  const $ = (id) => document.getElementById(id);
  const canvas = $('field'), ctx = canvas.getContext('2d');
  const GRID = 2;

  // ---------- Symbole (eigene SVG-Pfade, damit sie auf jedem Geraet gleich aussehen) ----------
  const ICONS = {
    flip: 'M4 8h13l-3-3M20 16H7l3 3', x: 'M6 6l12 12M18 6L6 18',
    undo: 'M8 6L3 11l5 5M3 11h11a5 5 0 0 1 0 10h-3', reset: 'M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5',
    bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z',
    grid: 'M4 5h6v6H4zM14 5h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    sound: 'M4 9v6h4l5 4V5L8 9H4zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11',
    mute: 'M4 9v6h4l5 4V5L8 9H4zM16.5 9.5l5 5M21.5 9.5l-5 5',
    back: 'M14 5l-7 7 7 7', lock: 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z',
  };
  const FILLED = {
    play: 'M7 4l13 8-13 8z', stop: 'M6 6h12v12H6z',
    star: 'M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4 6.1 20.7l1.3-6.6L2.5 9.5l6.6-.8z',
    trophy: 'M7 3h10v2h3v3a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.9V18h3v3H8v-3h3v-3.1A5 5 0 0 1 8.400 12H8a4 4 0 0 1-4-4V5h3zM6 7v1a2 2 0 0 0 1 1.700V7zm12 0h-1v2.700A2 2 0 0 0 18 8z',
  };
  function icon(name, cls) {
    const f = FILLED[name];
    return '<svg viewBox="0 0 24 24" ' + (cls ? 'class="' + cls + '" ' : '') + (f
      ? 'fill="currentColor"><path d="' + f + '"/>'
      : 'fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="' + ICONS[name] + '"/>') + '</svg>';
  }
  document.querySelectorAll('i[data-i]').forEach((el) => { el.outerHTML = icon(el.dataset.i); });
  document.querySelector('.trophy').innerHTML = icon('trophy').replace('<svg', '<svg style="color:#ffc94d"');

  // ---------- Spielstand ----------
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ohne Speicher spielen */ } },
  };
  let progress = LS.get('tinkerclick.progress', null); // { key: { stars, time } }
  if (!progress) { // alter Spielstand: Liste geloester Level-Nummern (damals 6 Level)
    progress = {};
    const old = LS.get('tinkerclick.solved', null) || LS.get('kettenwerk.solved', []);
    const keys = ['first-throw', 'headwind', 'circuit', 'hamster-power', 'lift-off', 'chain-reaction'];
    for (const id of old) if (keys[id - 1]) progress[keys[id - 1]] = { stars: 1 };
  }
  const starsOf = (l) => (progress[l.key] ? progress[l.key].stars : 0);
  const totalStars = () => T.LEVELS.reduce((s, l) => s + starsOf(l), 0);
  const solvedCount = () => T.LEVELS.filter((l) => starsOf(l) > 0).length;
  const unlocked = (i) => i <= solvedCount() + 1; // immer zwei offene Level zur Auswahl
  const starRow = (n) => [0, 1, 2].map((i) => icon('star', i < n ? 'on' : '')).join('');
  const starLine = () => icon('star') + ' ' + totalStars() + ' / ' + T.LEVELS.length * 3;

  // Aufbau des Spielers je Level; gespeicherte Aufbauten nur uebernehmen, wenn sie noch gueltig sind
  const savedBuilds = LS.get('tinkerclick.builds', {});
  const builds = T.LEVELS.map((l) => {
    const out = [];
    for (const p of Array.isArray(savedBuilds[l.key]) ? savedBuilds[l.key] : []) {
      if (!p || !l.inventory[p.type] || !isFinite(p.x) || !isFinite(p.y)) continue;
      const q = { type: p.type, x: +p.x, y: +p.y, flip: !!p.flip };
      if (out.filter((o) => o.type === q.type).length < l.inventory[q.type] && T.validPlacement(l, out, q, -1)) out.push(q);
    }
    return out;
  });
  const peeked = {}; // Level, in denen die Loesung gezeigt wurde (kostet einen Stern)

  // ---------- Zustand ----------
  let level = T.LEVELS[0], levelIndex = 0;
  let placed = builds[0];  // vom Spieler gesetzte Teile {type,x,y,flip}
  let history = [];        // Rueckgaengig-Stapel (JSON je Schritt)
  let selected = -1;
  let running = false, world = null, acc = 0, last = 0, clock = 0;
  let drag = null;         // {part, index, ox, oy, ok, backup}
  let scale = 1;
  let screen = 'play';     // 'title' | 'map' | 'finale' | 'play'
  let result = null;       // null | 'win' | 'fail'
  let runToken = 0, hintStage = 0, everRan = LS.get('tinkerclick.ran', false);
  let particles = [];
  const bounceAt = new WeakMap(); // Trampolin -> Zeitpunkt des letzten Treffers
  let toastTimer = 0;

  // ---------- Ton (WebAudio, ohne Dateien) ----------
  const Snd = (() => {
    let ac = null, muted = LS.get('tinkerclick.mute', false), lastHit = 0;
    function audio() {
      if (muted) return null;
      if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ac = new C(); } catch (e) { return null; } }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    }
    function tone(f0, f1, dur, type, vol, delay) {
      const a = audio(); if (!a) return;
      const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t);
      if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.03);
    }
    const S = {
      place: () => tone(420, 760, 0.09, 'triangle', 0.14),
      remove: () => tone(380, 170, 0.12, 'triangle', 0.12),
      flip: () => { tone(600, 900, 0.05, 'square', 0.05); tone(900, 600, 0.05, 'square', 0.05, 0.06); },
      deny: () => { tone(190, 150, 0.1, 'sawtooth', 0.07); tone(150, 120, 0.12, 'sawtooth', 0.07, 0.1); },
      start: () => { tone(330, 0, 0.08, 'triangle', 0.12); tone(495, 0, 0.12, 'triangle', 0.12, 0.08); },
      stop: () => tone(330, 220, 0.12, 'triangle', 0.1),
      trigger: () => { tone(1200, 0, 0.04, 'square', 0.06); tone(660, 990, 0.2, 'triangle', 0.12, 0.04); },
      win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0, i === 4 ? 0.5 : 0.16, 'triangle', 0.14, i * 0.11)),
      star: (i) => tone(880 + i * 220, 0, 0.18, 'sine', 0.12),
      fail: () => { tone(300, 240, 0.18, 'triangle', 0.1); tone(240, 180, 0.28, 'triangle', 0.1, 0.18); },
      click: () => tone(520, 0, 0.04, 'triangle', 0.08),
      hit(e) {
        const now = performance.now(); if (now - lastHit < 45) return; lastHit = now;
        const v = Math.min(0.16, 0.02 + e.speed / 3500);
        if (e.kind === 'bouncy') tone(260, 620, 0.16, 'sine', v + 0.05);
        else if (e.body === 'balloon') tone(500, 380, 0.06, 'sine', v * 0.6);
        else if (e.body === 'heavy') tone(95, 60, 0.12, 'sine', v + 0.08);
        else if (e.kind === 'belt') tone(140, 110, 0.06, 'square', v * 0.4);
        else tone(e.kind === 'wood' ? 240 : 180, 120, 0.07, 'triangle', v);
      },
    };
    return {
      play(name, arg) { if (S[name]) S[name](arg); },
      toggle() { muted = !muted; LS.set('tinkerclick.mute', muted); if (!muted) S.click(); },
      get muted() { return muted; },
    };
  })();

  // ---------- Layout ----------
  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const dpr = window.devicePixelRatio || 1;
    const w = Math.round(rect.width * dpr), h = Math.round(rect.width * dpr * T.FIELD_H / T.FIELD_W);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    scale = rect.width / T.FIELD_W;
    placeTools();
  }
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe(canvas);

  function toast(msg) {
    const el = $('toast'); el.textContent = msg; el.hidden = true; void el.offsetWidth; el.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
  }

  // ---------- Screens ----------
  function show(name) {
    if (name !== 'play' && running) toggleRun();
    screen = name;
    $('title').hidden = name !== 'title'; $('map').hidden = name !== 'map'; $('finale').hidden = name !== 'finale';
    if (name === 'title') {
      $('play').innerHTML = icon('play') + '<span>' + (solvedCount() ? 'Continue' : 'Play') + '</span>';
      $('titleStars').innerHTML = starLine(); $('titleStars').hidden = !solvedCount();
    } else if (name === 'map') buildMap();
    else if (name === 'finale') {
      const all = totalStars() === T.LEVELS.length * 3;
      $('finaleText').textContent = all ? 'Every machine runs perfectly. You are a master tinkerer!'
        : 'All ' + T.LEVELS.length + ' machines are running. Can you collect every star?';
      $('finaleStars').innerHTML = starLine();
    } else resize();
  }
  function buildMap() {
    $('mapStars').innerHTML = starLine();
    const box = $('tiles'); box.innerHTML = '';
    T.LEVELS.forEach((l, i) => {
      const b = document.createElement('button'), open = unlocked(i);
      b.className = 'tile' + (i === levelIndex ? ' current' : ''); b.disabled = !open;
      b.innerHTML = '<canvas width="320" height="200"></canvas><span class="num">' + l.id + '</span>' +
        (open ? '' : '<span class="lock">' + icon('lock') + '</span>') +
        '<span class="name"></span><span class="st">' + starRow(starsOf(l)) + '</span>';
      b.querySelector('.name').textContent = l.title;
      b.setAttribute('aria-label', 'Level ' + l.id + ': ' + l.title + (open ? '' : ' (locked)'));
      scene(b.querySelector('canvas').getContext('2d'), i, l, [], T.buildWorld(l, []), false, 0);
      b.addEventListener('click', () => { Snd.play('click'); loadLevel(i); show('play'); });
      box.appendChild(b);
    });
  }

  // ---------- Level ----------
  function loadLevel(i) {
    if (running) toggleRun();
    levelIndex = i; level = T.LEVELS[i]; placed = builds[i];
    selected = -1; drag = null; history = []; hintStage = 0; particles = [];
    $('levelLabel').textContent = 'Level ' + level.id + '/' + T.LEVELS.length;
    $('goal').innerHTML = '<b></b><span></span>';
    $('goal').firstChild.textContent = level.title; $('goal').lastChild.textContent = level.goal;
    $('goal').title = level.goal;
    hideSheet();
    refreshUi();
  }
  function saveBuilds() {
    const out = {};
    T.LEVELS.forEach((l, i) => { if (builds[i].length) out[l.key] = builds[i]; });
    LS.set('tinkerclick.builds', out);
  }
  function remember() { history.push(JSON.stringify(placed)); if (history.length > 60) history.shift(); }
  function setPlaced(list) { placed = list; builds[levelIndex] = list; selected = -1; }
  function undo() {
    if (running || !history.length) return;
    setPlaced(JSON.parse(history.pop())); Snd.play('remove'); refreshUi();
  }
  function resetLevel() {
    if (running || !placed.length) return;
    remember(); setPlaced([]); Snd.play('remove'); toast('All parts are back in the tray.'); refreshUi();
  }

  // ---------- Bauteilleiste ----------
  const left = (type) => level.inventory[type] - placed.filter((p) => p.type === type).length;
  function buildBin() {
    const bin = $('bin'); bin.innerHTML = '';
    for (const type of Object.keys(level.inventory)) {
      const def = T.PARTS[type], n = left(type);
      const el = document.createElement('div');
      el.className = 'slot' + (n ? '' : ' empty');
      el.innerHTML = '<canvas width="144" height="80"></canvas><span></span><b></b>';
      el.querySelector('span').textContent = def.name;
      el.querySelector('b').textContent = n;
      const c = el.querySelector('canvas').getContext('2d');
      const s = Math.min(128 / def.w, 66 / def.h, 2);
      c.translate(72, 40); c.scale(s, s);
      R.part(c, { type, x: 0, y: 0 }, 0, false, false);
      el.addEventListener('pointerdown', (e) => {
        if (running || left(type) <= 0) return;
        e.preventDefault();
        startDrag({ type, x: 0, y: 0, flip: false }, -1, 0, e.pointerType === 'mouse' ? 0 : -30 / scale, fieldPos(e));
      });
      bin.appendChild(el);
    }
  }

  // ---------- Eingabe ----------
  function fieldPos(e) {
    const r = canvas.getBoundingClientRect();
    if (r.width) scale = r.width / T.FIELD_W; // Layout kann sich seit dem letzten resize() geaendert haben
    return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
  }
  // Auf dem Touchscreen sind kleine Teile schwer zu treffen: Trefferflaeche mindestens ~44 CSS-px
  function hit(pos, touch) {
    let best = -1, bd = 1e9;
    for (let i = 0; i < placed.length; i++) {
      const p = placed[i], d = T.PARTS[p.type], min = touch ? 22 / scale : 0;
      const hw = Math.max(d.w / 2 + 5, min), hh = Math.max(d.h / 2 + 5, min);
      if (Math.abs(pos.x - p.x) > hw || Math.abs(pos.y - p.y) > hh) continue;
      const dist = Math.hypot(pos.x - p.x, pos.y - p.y);
      if (dist < bd) { bd = dist; best = i; }
    }
    return best;
  }
  function hitFixed(pos) {
    for (const p of level.fixed) {
      const d = T.PARTS[p.type], sh = T.shapesOf(p);
      if (d.w && Math.abs(pos.x - p.x) <= d.w / 2 + 3 && Math.abs(pos.y - p.y) <= d.h / 2 + 3) return true;
      const pt = { ax: pos.x, ay: pos.y, bx: pos.x, by: pos.y };
      for (const s of sh.segs) if (T.segSegDist(pt, s) < s.t + 5) return true;
    }
    return false;
  }
  // Ungueltige Position? Dann die naechste gueltige in der Naehe nehmen (Teile "rasten ein")
  function settle(part, index) {
    if (T.validPlacement(level, placed, part, index)) return true;
    const ox = part.x, oy = part.y; let best = null, bd = 12 * 12 + 1;
    for (let dy = -12; dy <= 12; dy += GRID) for (let dx = -12; dx <= 12; dx += GRID) {
      const d = dx * dx + dy * dy; if (d >= bd) continue;
      part.x = ox + dx; part.y = oy + dy;
      if (T.validPlacement(level, placed, part, index)) { best = [part.x, part.y]; bd = d; }
    }
    part.x = best ? best[0] : ox; part.y = best ? best[1] : oy;
    return !!best;
  }
  function startDrag(part, index, ox, oy, pos) {
    drag = { part, index, ox, oy, ok: false, backup: index >= 0 ? { x: part.x, y: part.y } : null, before: JSON.stringify(placed) };
    moveDrag(pos);
    $('partTools').hidden = true;
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }
  function moveDrag(pos) {
    const d = T.PARTS[drag.part.type];
    const snap = (v) => Math.round(v / GRID) * GRID;
    drag.part.x = snap(T.clamp(pos.x + drag.ox, d.w / 2, T.FIELD_W - d.w / 2));
    drag.part.y = snap(T.clamp(pos.y + drag.oy, d.h / 2, T.FLOOR_Y - d.h / 2));
    drag.ok = settle(drag.part, drag.index);
  }
  function onMove(e) { if (drag) { e.preventDefault(); moveDrag(fieldPos(e)); } }
  function onUp(e) {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    if (!drag) return;
    const d = drag; drag = null;
    const cancel = e.type === 'pointercancel';
    const overBin = !cancel && !!document.elementFromPoint(e.clientX, e.clientY)?.closest('#bin');
    const push = () => { history.push(d.before); if (history.length > 60) history.shift(); };
    if (d.index < 0) {               // neues Teil aus der Leiste
      if (d.ok && !overBin && !cancel) { push(); placed.push(d.part); selected = placed.length - 1; Snd.play('place'); }
      else if (!overBin && !cancel) { toast('No room there – the part went back to the tray.'); Snd.play('deny'); }
    } else if (overBin) {            // zurueck in die Leiste
      push(); placed.splice(d.index, 1); selected = -1; Snd.play('remove');
    } else if (!d.ok || cancel) {    // ungueltig -> alte Position
      d.part.x = d.backup.x; d.part.y = d.backup.y;
      if (!cancel) { toast('No room there.'); Snd.play('deny'); }
    } else if (d.part.x !== d.backup.x || d.part.y !== d.backup.y) { push(); Snd.play('place'); }
    refreshUi();
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (running) return;
    e.preventDefault();
    const pos = fieldPos(e), i = hit(pos, e.pointerType !== 'mouse');
    selected = i;
    if (i >= 0) startDrag(placed[i], i, placed[i].x - pos.x, placed[i].y - pos.y, pos);
    else if (hitFixed(pos)) toast('That part is bolted down. Use the parts from your tray.');
    refreshUi();
  });

  function flipSelected() {
    const p = placed[selected];
    if (running || !p || !T.PARTS[p.type].flippable) return;
    const before = JSON.stringify(placed), x = p.x, y = p.y;
    p.flip = !p.flip;
    if (!settle(p, selected)) { p.flip = !p.flip; p.x = x; p.y = y; toast('No room to flip it here.'); Snd.play('deny'); return; }
    history.push(before); Snd.play('flip'); refreshUi();
  }
  function removeSelected() {
    if (running || selected < 0) return;
    remember(); placed.splice(selected, 1); selected = -1; Snd.play('remove'); refreshUi();
  }
  function toggleRun() {
    running = !running; runToken++;
    drag = null; acc = 0; result = null; particles = [];
    world = running ? T.buildWorld(level, placed) : null;
    if (running) { selected = -1; if (!everRan) { everRan = true; LS.set('tinkerclick.ran', true); } }
    hideSheet();
    refreshUi();
  }
  function hideSheet() { $('sheet').hidden = true; }
  function setHint(stage) {
    hintStage = stage;
    if (stage === 2) peeked[level.key] = true;
    refreshUi();
  }

  $('run').addEventListener('click', () => { Snd.play(running ? 'stop' : 'start'); toggleRun(); });
  $('flip').addEventListener('click', flipSelected);
  $('remove').addEventListener('click', removeSelected);
  $('undo').addEventListener('click', undo);
  $('reset').addEventListener('click', resetLevel);
  $('hintBtn').addEventListener('click', () => { Snd.play('click'); setHint(hintStage ? 0 : 1); });
  $('showSolution').addEventListener('click', () => { Snd.play('click'); setHint(2); });
  $('sound').addEventListener('click', () => { Snd.toggle(); refreshUi(); });
  $('home').addEventListener('click', () => show('title'));
  $('levelsBtn').addEventListener('click', () => { Snd.play('click'); show('map'); });
  $('mapBack').addEventListener('click', () => show('play'));
  $('toLevels').addEventListener('click', () => { Snd.play('click'); show('map'); });
  $('finaleLevels').addEventListener('click', () => show('map'));
  $('finaleHome').addEventListener('click', () => show('title'));
  $('play').addEventListener('click', () => {
    Snd.play('start');
    const next = T.LEVELS.findIndex((l) => !starsOf(l));
    if (next < 0) { show('map'); return; }
    loadLevel(next); show('play');
  });
  $('sheetMain').addEventListener('click', () => {
    Snd.play('click');
    if (result === 'fail') toggleRun();
    else if (levelIndex + 1 < T.LEVELS.length) loadLevel(levelIndex + 1);
    else show('finale');
  });
  $('sheetAlt').addEventListener('click', () => {
    Snd.play('click');
    const wasFail = result === 'fail';
    toggleRun();
    if (wasFail) setHint(1);
  });
  window.addEventListener('keydown', (e) => {
    const onButton = e.target && e.target.closest && e.target.closest('button, a, input');
    if (e.key === 'Escape') { if (screen === 'map') show('play'); else if (running) toggleRun(); return; }
    if (screen !== 'play') return;
    if (e.key === ' ') { if (onButton) return; e.preventDefault(); Snd.play(running ? 'stop' : 'start'); toggleRun(); }
    else if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); undo(); }
    else if (e.key === 'r' || e.key === 'R') flipSelected();
    else if (e.key === 'h' || e.key === 'H') setHint(hintStage ? 0 : 1);
    else if (e.key === 'Delete' || e.key === 'Backspace') removeSelected();
  });

  // Runde Knoepfe direkt am ausgewaehlten Teil
  function placeTools() {
    const el = $('partTools'), p = placed[selected];
    if (running || drag || !p || screen !== 'play') { el.hidden = true; return; }
    const d = T.PARTS[p.type], w = canvas.getBoundingClientRect().width;
    $('flip').hidden = !d.flippable;
    el.hidden = false;
    const half = (d.flippable ? 86 : 40) / 2 + 4;
    let y = (p.y - d.h / 2) * scale - 50;
    if (y < 4) y = (p.y + d.h / 2) * scale + 10;
    el.style.left = T.clamp(p.x * scale, half, w - half) + 'px';
    el.style.top = y + 'px';
  }
  function refreshUi() {
    $('run').innerHTML = icon(running ? 'stop' : 'play') + '<span>' + (running ? 'Stop' : 'Start') + '</span>';
    $('run').classList.toggle('stop', running);
    $('run').classList.toggle('pulse', !running && !everRan && placed.length > 0);
    $('undo').disabled = running || !history.length;
    $('reset').disabled = running || !placed.length;
    $('sound').innerHTML = icon(Snd.muted ? 'mute' : 'sound');
    $('hint').hidden = !hintStage; document.body.classList.toggle('hinting', !!hintStage);
    $('hintText').textContent = hintStage === 2 ? level.hint + ' The glowing outlines show one way to do it.' : level.hint;
    $('showSolution').hidden = hintStage === 2;
    const p = placed[selected];
    // Level 2 uebt das Umdrehen: der Knopf pulsiert, solange das Band falsch herum liegt
    $('flip').classList.toggle('pulse', level.key === 'wrong-way' && !starsOf(level) && !!p && !p.flip);
    document.body.classList.toggle('running', running);
    buildBin(); placeTools(); saveBuilds();
  }

  // ---------- Ergebnis ----------
  function showSheet(kind, stars, time) {
    const el = $('sheet'); el.classList.toggle('fail', kind === 'fail');
    $('stars').hidden = $('starList').hidden = kind === 'fail';
    if (kind === 'win') {
      const par = level.solution.length, n = placed.length;
      $('stars').innerHTML = starRow(stars);
      $('sheetTitle').textContent = stars === 3 ? 'Perfect!' : 'Solved!';
      $('sheetText').textContent = 'Done in ' + time.toFixed(1) + ' s with ' + n + (n === 1 ? ' part.' : ' parts.');
      $('starList').innerHTML = '<li class="on">Solved</li><li class="' + (peeked[level.key] ? '' : 'on') + '">No peeking</li>' +
        '<li class="' + (n <= par ? 'on' : '') + '">' + par + (par === 1 ? ' part' : ' parts') + ' or fewer</li>';
      const lastLevel = levelIndex + 1 >= T.LEVELS.length;
      $('sheetMain').innerHTML = '<span>' + (lastLevel ? 'Finish' : 'Next level') + '</span>';
      $('sheetAlt').textContent = 'Keep tinkering';
      for (let i = 0; i < stars; i++) setTimeout(() => Snd.play('star', i), 250 + i * 200);
    } else {
      $('sheetTitle').textContent = 'Not quite yet';
      $('sheetText').textContent = 'The machine came to a stop. Move a part and try again.';
      $('sheetMain').innerHTML = icon('reset') + '<span>Try again</span>';
      $('sheetAlt').textContent = 'Hint';
    }
    el.hidden = true; void el.offsetWidth; el.hidden = false;
  }
  function goalSpots() { // wo gefeiert wird
    const view = world || T.buildWorld(level, placed);
    return (level.win === 'lamp') ? view.lamps.map((l) => ({ x: l.px, y: l.py + 4 })) : view.goals.map((g) => ({ x: g.x + g.w / 2, y: g.y }));
  }
  function onWin() {
    result = 'win';
    const stars = 1 + (peeked[level.key] ? 0 : 1) + (placed.length <= level.solution.length ? 1 : 0);
    const old = progress[level.key];
    if (!old || stars > old.stars || (stars === old.stars && world.time < (old.time || 1e9))) {
      progress[level.key] = { stars: Math.max(stars, old ? old.stars : 0), time: +world.time.toFixed(2) };
      LS.set('tinkerclick.progress', progress);
    }
    Snd.play('win');
    const colors = ['#ffc94d', '#ff6a5c', '#5fd6ff', '#7be07b', '#d79bff', '#ffffff'];
    for (let i = 0; i < 110; i++) particles.push({
      kind: 'confetti', x: Math.random() * T.FIELD_W, y: -10 - Math.random() * 120, vx: (Math.random() - 0.5) * 90, vy: 40 + Math.random() * 120,
      g: 160, life: 4, max: 4, size: 2.4 + Math.random() * 2, color: colors[i % colors.length], rot: Math.random() * 6, spin: (Math.random() - 0.5) * 10,
    });
    for (const s of goalSpots()) burst(s.x, s.y, 26, '#ffe680', 190);
    const token = runToken;
    const time = world.time;
    setTimeout(() => { if (token === runToken && running) showSheet('win', stars, time); }, 1100); // erst den Erfolg sehen lassen
  }
  function onFail() { result = 'fail'; Snd.play('fail'); showSheet('fail'); }

  // ---------- Effekte ----------
  function burst(x, y, n, color, speed) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, v = speed * (0.35 + Math.random() * 0.65);
      particles.push({ kind: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 260, life: 0.6, max: 0.6, size: 1.6, color });
    }
  }
  function handleEvents() {
    for (const e of world.events) {
      if (e.type === 'trigger') { Snd.play('trigger'); burst(e.x, e.y, 14, '#ffe680', 150); }
      else if (e.type === 'hit') {
        Snd.play('hit', e);
        if (e.part) bounceAt.set(e.part, world.time);
        if (e.speed > 140 && particles.length < 300) {
          const n = Math.min(6, 2 + (e.speed / 150 | 0));
          for (let i = 0; i < n; i++) particles.push({
            kind: 'dot', x: e.x, y: e.y, vx: (Math.random() - 0.5) * 90, vy: -Math.random() * 70, g: 200, life: 0.45, max: 0.45,
            size: 1.6 + Math.random() * 1.4, color: e.kind === 'bouncy' ? '#bfe3ff' : 'rgba(255,240,215,.85)',
          });
        }
      }
    }
    world.events.length = 0;
  }
  function stepParticles(dt) {
    for (const q of particles) {
      q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt;
      if (q.kind === 'confetti') { q.rot += q.spin * dt; q.vx *= 0.99; if (q.vy > 110) q.vy = 110; }
    }
    particles = particles.filter((q) => q.life > 0 && q.y < T.FIELD_H + 20);
  }

  // ---------- Tutorial-Finger: zeigt im ersten Level das Ziehen aus der Leiste ----------
  const coachActive = () => screen === 'play' && levelIndex === 0 && !running && !drag && !placed.length && !starsOf(level);
  function updateCoach(t) {
    const el = $('coach'), slot = coachActive() && document.querySelector('.slot:not(.empty)');
    if (!slot) { el.hidden = true; return; }
    const a = slot.getBoundingClientRect(), c = canvas.getBoundingClientRect(), goal = level.solution[0];
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = c.left + goal.x * scale, y1 = c.top + goal.y * scale;
    const u = (t % 2.6) / 2.6, m = T.clamp((u - 0.2) / 0.5, 0, 1), k = m * m * (3 - 2 * m);
    el.hidden = false;
    el.style.transform = 'translate(' + (x0 + (x1 - x0) * k) + 'px,' + (y0 + (y1 - y0) * k) + 'px)';
    el.style.opacity = u < 0.08 ? u / 0.08 : u > 0.88 ? (1 - u) / 0.12 : 1;
    const pressed = u > 0.12 && u < 0.78;
    el.firstElementChild.style.transform = 'scale(' + (pressed ? 0.7 : 1.15) + ')';
    el.firstElementChild.style.opacity = pressed ? 1 : 0.5;
  }

  // ---------- Zeichnen ----------
  // Gemeinsame Szene fuer Spielfeld, Titel-Demo und Level-Vorschau
  function scene(c, idx, lvl, parts, view, run, time, under, skip) {
    const k = c.canvas.width / T.FIELD_W;
    c.setTransform(k, 0, 0, k, 0, 0);
    R.background(c, R.themeOf(idx));
    const on = new Map();
    for (const q of view.sources) on.set(q.part, q.on);
    for (const q of view.sockets) on.set(q.part, run ? q.live : !q.src);
    for (const q of view.fans.concat(view.lamps)) on.set(q.part, run && q.on);
    if (under) under(view);
    for (const d of view.fans.concat(view.lamps)) {
      if (d.socket) R.cable(c, d.px, d.py, d.socket.x, d.socket.y, run && d.socket.live, time);
    }
    const fx = (p) => (p.type === 'trampoline' && bounceAt.has(p) ? { squash: Math.max(0, 1 - (time - bounceAt.get(p)) / 0.22) } : null);
    for (const p of lvl.fixed) R.part(c, p, time, run, on.get(p), run ? fx(p) : null);
    parts.forEach((p, i) => { if (i !== skip) R.part(c, p, time, run, on.get(p), run ? fx(p) : null); });
    return on;
  }
  function render() {
    const time = running ? world.time : clock;
    // Im Baumodus zeigt eine Vorschauwelt, welches Geraet an welcher Steckdose haengt
    const newPart = drag && drag.index < 0 ? [drag.part] : [];
    const view = running ? world : T.buildWorld(level, placed.concat(newPart));
    const active = drag ? drag.part : placed[selected];
    const electric = !running && active && T.PARTS[active.type].electric;
    scene(ctx, levelIndex, level, placed, view, running, time, () => {
      if (running) return;
      if (electric) { // Kabelreichweite aller Steckdosen
        const mine = view.fans.concat(view.lamps).find((d) => d.part === active);
        for (const s of view.sockets) R.range(ctx, s.x, s.y, !!mine && mine.socket === s, clock);
      }
      for (const f of view.fans) R.windZone(ctx, f, f.part === active, clock);
    }, drag ? drag.index : -1);
    if (!running) {
      if (hintStage === 2) for (const g of level.solution) R.ghost(ctx, g, clock);
      else if (coachActive()) R.ghost(ctx, level.solution[0], clock);
      if (selected >= 0 && !drag && placed[selected]) R.selection(ctx, placed[selected], true, clock);
    }
    for (const b of view.balls) R.ball(ctx, b, time);
    if (drag) {
      ctx.globalAlpha = drag.ok ? 0.92 : 0.55;
      R.part(ctx, drag.part, 0, false, false);
      ctx.globalAlpha = 1;
      R.selection(ctx, drag.part, drag.ok, clock);
    }
    if (!running) {
      for (const d of view.fans.concat(view.lamps)) if (!d.socket) R.noPower(ctx, d.px, d.py - 30, clock);
      if (level.win === 'lamp') for (const l of view.lamps) R.goalRing(ctx, l.px, l.py + 4, clock);
      else for (const g of view.goals) R.goalMarker(ctx, g.x + g.w / 2, g.y - 14, clock);
    }
    R.particles(ctx, particles);
    if (drag && scale < 0.8) loupe(drag.part);
  }
  // Lupe: auf kleinen Bildschirmen zeigt ein vergroesserter Ausschnitt, wo das gezogene Teil landet
  function loupe(p) {
    const k = canvas.width / T.FIELD_W, z = 2.2, w = 170, h = 104, sw = w / z, sh = h / z;
    const dx = p.x < T.FIELD_W / 2 ? T.FIELD_W - w - 8 : 8, dy = p.y < 150 ? T.FLOOR_Y - h - 8 : 8;
    const sx = T.clamp(p.x - sw / 2, 0, T.FIELD_W - sw), sy = T.clamp(p.y - sh / 2, 0, T.FIELD_H - sh);
    ctx.save();
    ctx.beginPath(); ctx.roundRect(dx, dy, w, h, 10); ctx.clip();
    ctx.drawImage(canvas, sx * k, sy * k, sw * k, sh * k, dx, dy, w, h);
    ctx.restore();
    ctx.strokeStyle = '#0c1422'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(dx, dy, w, h, 10); ctx.stroke();
    ctx.strokeStyle = '#ffc94d'; ctx.lineWidth = 2; ctx.stroke();
  }

  // Titelbild: die Level laufen im Hintergrund von selbst
  const demo = { i: 0, world: null, hold: 0 };
  const dctx = $('demo').getContext('2d');
  function stepDemo(dt) {
    if (!demo.world) {
      demo.i = (demo.i + 1) % T.LEVELS.length; demo.hold = 0;
      demo.world = T.buildWorld(T.LEVELS[demo.i], T.LEVELS[demo.i].solution);
    }
    const w = demo.world;
    for (let n = Math.round(dt / T.DT); n > 0; n--) T.step(w, T.DT);
    for (const e of w.events) if (e.type === 'hit' && e.part) bounceAt.set(e.part, w.time);
    w.events.length = 0;
    if (w.won) demo.hold += dt;
    scene(dctx, demo.i, T.LEVELS[demo.i], T.LEVELS[demo.i].solution, w, true, w.time);
    for (const b of w.balls) R.ball(dctx, b, w.time);
    if (demo.hold > 2 || w.time > 14) demo.world = null;
  }

  // ---------- Schleife ----------
  function frame(now) {
    const dt = Math.min((now - last) / 1000 || 0, 0.05); last = now; clock += dt;
    if (screen === 'title') stepDemo(dt);
    if (screen === 'play') {
      if (running && world) {
        acc += dt;
        while (acc >= T.DT) { T.step(world, T.DT); acc -= T.DT; }
        handleEvents();
        if (!result) {
          if (world.won) onWin();
          else if (world.restTimer > 1.3 || world.time > 30) onFail(); // nichts bewegt sich mehr
        }
      }
      stepParticles(dt);
      render();
      updateCoach(clock);
    } else $('coach').hidden = true;
    requestAnimationFrame(frame);
  }

  // ---------- Start ----------
  const params = new URLSearchParams(location.search), dbg = params.get('debug');
  resize();
  loadLevel(T.clamp((+params.get('level') || 1) - 1, 0, T.LEVELS.length - 1)); // ?level=3
  if (dbg === 'solution' || dbg === 'run') { setPlaced(level.solution.map((p) => Object.assign({}, p))); refreshUi(); }
  if (params.has('sel')) { selected = +params.get('sel'); refreshUi(); } // ?sel=0 waehlt ein Teil aus
  if (params.has('drag')) { const i = +params.get('drag'); selected = i; drag = { part: placed[i], index: i, ok: true }; } // ?drag=0 zeigt den Ziehzustand (nur zum Testen)
  if (dbg === 'peek') setHint(2);            // ?debug=peek zeigt die Geisterteile
  if (dbg === 'run' || dbg === 'start') {    // ?debug=run&t=5 spult die Loesung vor, ?debug=start den eigenen Aufbau
    toggleRun();
    const t = +params.get('t') || 0;
    for (let i = 0; i < t / T.DT && !world.won; i++) T.step(world, T.DT);
    world.events.length = 0;
  }
  // Ohne Parameter beginnt das Spiel mit dem Titelbild; ?screen=map|finale|title oeffnet einen Screen direkt
  show(params.get('screen') || (params.has('level') || dbg ? 'play' : 'title'));
  window.TMGame = { get placed() { return placed; }, get world() { return world; }, loadLevel, show };
  requestAnimationFrame(frame);
})();
