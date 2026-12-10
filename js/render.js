// TinkerClick – Zeichnen (eigene, prozedurale Grafik)
(function (G) {
  'use strict';
  const T = G.TM;
  const R = (T.Render = {});
  const TAU = Math.PI * 2;

  // Farbstimmungen der Werkstatt; je zwei Level teilen sich eine
  R.THEMES = [
    { top: '#4a8fc4', bottom: '#27557f', dot: '#1d4468', floor: '#b98248', plank: '#8f5f2e', edge: '#e0b070' },
    { top: '#3fa590', bottom: '#1f6660', dot: '#17504c', floor: '#b98248', plank: '#8f5f2e', edge: '#e0b070' },
    { top: '#8572c9', bottom: '#463a86', dot: '#372d6c', floor: '#a9794a', plank: '#7d5730', edge: '#d9ae78' },
    { top: '#c0627f', bottom: '#6a2f55', dot: '#542345', floor: '#a9794a', plank: '#7d5730', edge: '#d9ae78' },
  ];
  R.themeOf = (levelIndex) => (levelIndex >> 1) % R.THEMES.length;

  // ---------- Helfer ----------
  let shadowsOn = true;
  function sh(ctx, on) {
    if (on && shadowsOn) {
      const k = ctx.getTransform().a;
      ctx.shadowColor = 'rgba(0,0,0,.4)'; ctx.shadowBlur = 5 * k; ctx.shadowOffsetX = 1.5 * k; ctx.shadowOffsetY = 3.5 * k;
    } else {
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
    }
  }
  function line(ctx, ax, ay, bx, by, w, color) {
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  }
  function rrect(ctx, x, y, w, h, r, fill, stroke, lw) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.5; ctx.stroke(); }
  }
  function disc(ctx, x, y, r, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
  function oval(ctx, x, y, rx, ry, fill, rot) { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, TAU); ctx.fill(); }

  function wood(ctx, ax, ay, bx, by, t) {
    sh(ctx, true);
    line(ctx, ax, ay, bx, by, t * 2 + 2.4, '#4a2a10');
    sh(ctx, false);
    line(ctx, ax, ay, bx, by, t * 2, '#d2924c');
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
    let nx = -dy / L, ny = dx / L;
    if (ny > 0) { nx = -nx; ny = -ny; } // Normale zeigt nach oben: Glanzlicht oben, Schatten unten
    const o = t * 0.45;
    line(ctx, ax + nx * o, ay + ny * o, bx + nx * o, by + ny * o, Math.max(1.2, t * 0.4), '#f0c183');
    line(ctx, ax - nx * o, ay - ny * o, bx - nx * o, by - ny * o, Math.max(1, t * 0.35), '#b57534');
  }
  // Metallplatte mit Schraube: so erkennt man festgeschraubte Levelteile
  function bolt(ctx, x, y, r) {
    disc(ctx, x, y, r + 1, '#2c343c'); disc(ctx, x, y, r, '#b9c3cc');
    disc(ctx, x - r * 0.25, y - r * 0.25, r * 0.45, '#e6ecf1');
    line(ctx, x - r * 0.55, y + r * 0.1, x + r * 0.55, y - r * 0.1, 0.9, '#48525c');
  }

  // ---------- Teile ----------
  const draw = {
    beam(ctx, p) {
      const t = p.t || 3;
      wood(ctx, p.x1, p.y1, p.x2, p.y2, t);
      const dx = p.x2 - p.x1, dy = p.y2 - p.y1, L = Math.hypot(dx, dy) || 1, o = Math.min(5, L / 4);
      bolt(ctx, p.x1 + (dx / L) * o, p.y1 + (dy / L) * o, Math.min(2.4, t * 0.75));
      bolt(ctx, p.x2 - (dx / L) * o, p.y2 - (dy / L) * o, Math.min(2.4, t * 0.75));
    },
    ramp(ctx, p) {
      const d = p.flip ? -1 : 1;
      wood(ctx, p.x - 37 * d, p.y - 10, p.x + 37 * d, p.y + 10, 3);
      ctx.fillStyle = 'rgba(74,42,16,.55)'; // kleine Richtungspfeile im Holz
      for (const u of [-0.3, 0.3]) {
        const cx = p.x + 37 * d * u, cy = p.y + 10 * u;
        ctx.beginPath(); ctx.moveTo(cx + 3.2 * d, cy + 0.9); ctx.lineTo(cx - 2 * d, cy - 2.4); ctx.lineTo(cx - 2.6 * d, cy + 1.2); ctx.fill();
      }
    },
    trampoline(ctx, p, time, running, on, fx) {
      const dip = ((fx && fx.squash) || 0) * 5;
      sh(ctx, true);
      line(ctx, p.x - 18, p.y - 3, p.x - 23, p.y + 10, 3, '#7c8894');
      line(ctx, p.x + 18, p.y - 3, p.x + 23, p.y + 10, 3, '#7c8894');
      sh(ctx, false);
      line(ctx, p.x - 23, p.y + 10, p.x - 19, p.y + 10, 3, '#3d4650');
      line(ctx, p.x + 23, p.y + 10, p.x + 19, p.y + 10, 3, '#3d4650');
      const curve = (w, color, dy) => {
        ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x - 21, p.y - 6 + dy);
        ctx.quadraticCurveTo(p.x, p.y - 6 + dy + dip * 2, p.x + 21, p.y - 6 + dy); ctx.stroke();
      };
      sh(ctx, true); curve(8.5, '#123f7c', 0); sh(ctx, false);
      curve(6, '#3f9df0', 0); curve(1.4, '#c5e3ff', -1.6);
      disc(ctx, p.x - 21, p.y - 6, 2.2, '#ffd35a'); disc(ctx, p.x + 21, p.y - 6, 2.2, '#ffd35a');
    },
    conveyor(ctx, p, time, running) {
      const dir = p.flip ? -1 : 1;
      sh(ctx, true);
      line(ctx, p.x - 41, p.y, p.x + 41, p.y, 16, '#14181d');
      sh(ctx, false);
      line(ctx, p.x - 41, p.y, p.x + 41, p.y, 13, '#6a7682');
      line(ctx, p.x - 41, p.y - 4.6, p.x + 41, p.y - 4.6, 1.4, '#a4b0bb');
      line(ctx, p.x - 41, p.y, p.x + 41, p.y, 7, '#262c33');
      const off = running ? (time * 90 * dir) % 14 : 0;
      ctx.save();
      ctx.beginPath(); ctx.rect(p.x - 44, p.y - 4, 88, 8); ctx.clip();
      ctx.strokeStyle = '#ffc94d'; ctx.lineWidth = 1.8; ctx.lineCap = 'butt';
      for (let x = -56 + off; x < 56; x += 14) {
        ctx.beginPath();
        ctx.moveTo(p.x + x - 3 * dir, p.y - 3); ctx.lineTo(p.x + x + 2 * dir, p.y); ctx.lineTo(p.x + x - 3 * dir, p.y + 3);
        ctx.stroke();
      }
      ctx.restore();
      const a = running ? time * 9 * dir : 0;
      for (const ex of [-41, 41]) {
        disc(ctx, p.x + ex, p.y, 4, '#c3ccd4'); disc(ctx, p.x + ex, p.y, 1.3, '#14181d');
        line(ctx, p.x + ex - Math.cos(a) * 3, p.y - Math.sin(a) * 3, p.x + ex + Math.cos(a) * 3, p.y + Math.sin(a) * 3, 0.9, '#48525c');
      }
    },
    fan(ctx, p, time, running, on) {
      running = running && on;
      const dir = p.flip ? -1 : 1;
      if (running) { // Windstriche
        ctx.strokeStyle = 'rgba(235,248,255,.6)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) {
          const ph = (time * 1.7 + i * 0.37) % 1, y = p.y - 15 + i * 6;
          const x = p.x + dir * (19 + ph * 108);
          ctx.globalAlpha = (1 - ph) * 0.9;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + dir * 7, y - 2, x + dir * 14, y); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      // Fuss und Gehaeuse
      sh(ctx, true);
      rrect(ctx, p.x - 15, p.y - 17, 30, 34, 7, '#12453a');
      sh(ctx, false);
      rrect(ctx, p.x - 13.6, p.y - 15.6, 27.2, 31.2, 6, '#35c2a0');
      rrect(ctx, p.x - 13.6, p.y - 15.6, 27.2, 9, 6, '#62dcbd');
      rrect(ctx, p.x - 13.6, p.y - 11, 27.2, 26.6, 5, '#35c2a0');
      rrect(ctx, p.x - 9, p.y + 12, 18, 3.6, 1.5, '#1f7d68');
      // Korb mit Rotor
      disc(ctx, p.x, p.y - 2, 11.6, '#0d2b25'); disc(ctx, p.x, p.y - 2, 10.4, '#17433a');
      const a = running ? time * 26 : 0.5;
      if (running) { ctx.globalAlpha = 0.35; disc(ctx, p.x, p.y - 2, 9.4, '#e9fbf6'); ctx.globalAlpha = 1; }
      for (let i = 0; i < 3; i++) {
        const q = a + (i * TAU) / 3;
        oval(ctx, p.x + Math.cos(q) * 5, p.y - 2 + Math.sin(q) * 5, 5, 2.7, running ? 'rgba(240,252,248,.75)' : '#e3f3ee', q + 0.5);
      }
      ctx.strokeStyle = 'rgba(8,30,26,.7)'; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.arc(p.x, p.y - 2, 6.2, 0, TAU); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const q = (i * Math.PI) / 4;
        ctx.beginPath(); ctx.moveTo(p.x - Math.cos(q) * 10.4, p.y - 2 - Math.sin(q) * 10.4);
        ctx.lineTo(p.x + Math.cos(q) * 10.4, p.y - 2 + Math.sin(q) * 10.4); ctx.stroke();
      }
      disc(ctx, p.x, p.y - 2, 2.6, '#ffc94d'); disc(ctx, p.x - 0.7, p.y - 2.7, 1, '#fff0b8');
      // Pfeil fuer die Blasrichtung
      ctx.fillStyle = '#ffc94d'; ctx.strokeStyle = '#7a5410'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(p.x + dir * 21, p.y - 2); ctx.lineTo(p.x + dir * 15.5, p.y - 7); ctx.lineTo(p.x + dir * 15.5, p.y + 3);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    },
    socket(ctx, p, time, running, on) {
      if (on) { ctx.globalAlpha = 0.28; disc(ctx, p.x, p.y, 15, '#9dff8f'); ctx.globalAlpha = 1; }
      sh(ctx, true);
      rrect(ctx, p.x - 10, p.y - 10, 20, 20, 4, '#5d5746');
      sh(ctx, false);
      rrect(ctx, p.x - 8.8, p.y - 8.8, 17.6, 17.6, 3, '#f4eedd');
      rrect(ctx, p.x - 6.2, p.y - 6.4, 12.4, 9.6, 2.5, '#ddd5bf');
      ctx.fillStyle = '#35322b';
      ctx.fillRect(p.x - 4.2, p.y - 4.4, 2.2, 5.2); ctx.fillRect(p.x + 2, p.y - 4.4, 2.2, 5.2);
      disc(ctx, p.x, p.y + 5.6, 2.1, '#35322b');
      disc(ctx, p.x, p.y + 5.6, 1.5, on ? '#63f05c' : '#b5362d');
    },
    switch(ctx, p, time, running, on) {
      const up = p.y < 40 ? -1 : 1; // Deckenschalter zeigt nach unten
      sh(ctx, true);
      rrect(ctx, p.x - 15, p.y - 3, 30, 7, 2.5, '#2e353c');
      sh(ctx, false);
      rrect(ctx, p.x - 14, p.y - 2.2, 28, 5.4, 2, '#97a3ae');
      const bh = on ? 3 : 6.5, by = up > 0 ? p.y - 3 - bh : p.y + 4;
      rrect(ctx, p.x - 9, by, 18, bh, 2, on ? '#4fd658' : '#ee4a3d', '#2e353c', 1.2);
      line(ctx, p.x - 6, by + (up > 0 ? 1.4 : bh - 1.4), p.x + 6, by + (up > 0 ? 1.4 : bh - 1.4), 1, on ? '#b9ffbd' : '#ffb1a8');
    },
    hamster(ctx, p, time, running, on) {
      // Kaefig
      sh(ctx, true);
      rrect(ctx, p.x - 29, p.y - 27, 58, 54, 7, '#39424b');
      sh(ctx, false);
      rrect(ctx, p.x - 27, p.y - 25, 54, 50, 5.5, '#22344a');
      rrect(ctx, p.x - 27, p.y - 25, 54, 18, 5.5, '#2c4460');
      rrect(ctx, p.x - 27, p.y + 17, 54, 8, 3, '#d9b77a'); // Streu
      // Laufrad
      const cx = p.x, cy = p.y - 2, a = on ? time * 9 : 0.3;
      ctx.strokeStyle = '#8f9ba6'; ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const q = a + (i * Math.PI) / 6;
        ctx.beginPath(); ctx.moveTo(cx - Math.cos(q) * 20, cy - Math.sin(q) * 20); ctx.lineTo(cx + Math.cos(q) * 20, cy + Math.sin(q) * 20); ctx.stroke();
      }
      ctx.strokeStyle = '#dfe6ec'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(cx, cy, 20.5, 0, TAU); ctx.stroke();
      ctx.strokeStyle = '#7f8b96'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(cx, cy, 18.6, 0, TAU); ctx.stroke();
      disc(ctx, cx, cy, 2.6, '#ffc94d');
      // eigener Hamster: Koerper, Kopf, Ohr, Auge, Nase
      const bob = on ? Math.sin(time * 18) * 1.1 : 0, by = p.y + 9.5 + bob;
      const fur = '#e8a653', dark = '#c07e33', light = '#fbe6c2';
      if (on) {
        const leg = Math.sin(time * 30) * 4;
        line(ctx, p.x - 6, by + 5, p.x - 6 + leg, by + 8.5, 2.2, dark);
        line(ctx, p.x + 4, by + 5, p.x + 4 - leg, by + 8.5, 2.2, dark);
      }
      disc(ctx, p.x - 11.5, by + 1, 2, dark);                       // Schwanz
      oval(ctx, p.x - 2, by + (on ? 0 : 1.5), 11, on ? 7 : 6, fur);  // Koerper
      oval(ctx, p.x - 1, by + 3.4, 7, 3, light);                     // Bauch
      disc(ctx, p.x + 5.5, by - 9, 2.9, dark); disc(ctx, p.x + 5.5, by - 9, 1.5, '#f7a8a0'); // Ohr
      disc(ctx, p.x + 8, by - 3 + (on ? 0 : 2), 6.2, fur);           // Kopf
      disc(ctx, p.x + 9.5, by - 0.5 + (on ? 0 : 2), 3.2, light);     // Backe
      disc(ctx, p.x + 14, by - 3 + (on ? 0 : 2), 1.1, '#e86a7a');    // Nase
      if (on) {
        disc(ctx, p.x + 10, by - 4.6, 1.5, '#1b1b1b'); disc(ctx, p.x + 10.5, by - 5.1, 0.5, '#fff');
      } else {
        ctx.strokeStyle = '#1b1b1b'; ctx.lineWidth = 1; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(p.x + 10, by - 2.8, 1.5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); // geschlossenes Auge
        const f = (time * 0.6) % 1; // schlafende z steigen auf
        ctx.fillStyle = '#eaf2f8'; ctx.font = 'bold 8px sans-serif'; ctx.fillText('z', p.x + 15, p.y - 4);
        ctx.font = 'bold 6px sans-serif'; ctx.fillText('z', p.x + 20, p.y - 11);
        ctx.globalAlpha = 1 - f; ctx.font = 'bold 5px sans-serif'; ctx.fillText('z', p.x + 23, p.y - 17 - f * 4); ctx.globalAlpha = 1;
      }
      // Glanz auf der Scheibe und Betriebslicht
      ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.x - 22, p.y - 9); ctx.lineTo(p.x - 12, p.y - 21); ctx.stroke();
      disc(ctx, p.x + 22, p.y - 20, 2.6, '#1b2530'); disc(ctx, p.x + 22, p.y - 20, 1.8, on ? '#63f05c' : '#b5362d');
    },
    lamp(ctx, p, time, running, on) {
      if (on) {
        const pulse = 1 + Math.sin(time * 6) * 0.04;
        const g = ctx.createRadialGradient(p.x, p.y + 4, 2, p.x, p.y + 4, 46 * pulse);
        g.addColorStop(0, 'rgba(255,240,160,.85)'); g.addColorStop(0.4, 'rgba(255,225,120,.35)'); g.addColorStop(1, 'rgba(255,225,120,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y + 4, 46 * pulse, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,245,190,.8)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
        for (let i = 0; i < 8; i++) {
          const q = (i * TAU) / 8 + time * 0.6;
          ctx.beginPath(); ctx.moveTo(p.x + Math.cos(q) * 14, p.y + 4 + Math.sin(q) * 14);
          ctx.lineTo(p.x + Math.cos(q) * 19, p.y + 4 + Math.sin(q) * 19); ctx.stroke();
        }
      }
      sh(ctx, true);
      rrect(ctx, p.x - 5.5, p.y - 15, 11, 9, 2, '#2e353c');
      disc(ctx, p.x, p.y + 4, 10.4, '#2e353c');
      sh(ctx, false);
      rrect(ctx, p.x - 4.5, p.y - 14, 9, 7.4, 1.5, '#a3aeb8');
      line(ctx, p.x - 4, p.y - 11.6, p.x + 4, p.y - 11.6, 0.8, '#5d6872');
      line(ctx, p.x - 4, p.y - 9.2, p.x + 4, p.y - 9.2, 0.8, '#5d6872');
      disc(ctx, p.x, p.y + 4, 9.2, on ? '#ffe66b' : '#8fa0ae');
      disc(ctx, p.x - 3, p.y + 0.5, 3, on ? '#fffbe0' : '#c4d0da');
      ctx.strokeStyle = on ? '#fff8d0' : '#4b5661'; ctx.lineWidth = 1; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(p.x - 3, p.y - 4); ctx.lineTo(p.x - 2, p.y + 5); ctx.lineTo(p.x, p.y + 2);
      ctx.lineTo(p.x + 2, p.y + 5); ctx.lineTo(p.x + 3, p.y - 4); ctx.stroke();
    },
    basket(ctx, p) {
      const l = p.x - 26, r = p.x + 26, t = p.y - 18, b = p.y + 18;
      ctx.save();
      ctx.beginPath(); ctx.moveTo(l, t); ctx.lineTo(r, t); ctx.lineTo(r - 1, b); ctx.lineTo(l + 1, b); ctx.closePath();
      sh(ctx, true); ctx.fillStyle = '#c98a35'; ctx.fill(); sh(ctx, false);
      ctx.clip();
      ctx.strokeStyle = '#8a5518'; ctx.lineWidth = 1.2;
      for (let i = -60; i < 60; i += 7) {
        ctx.beginPath(); ctx.moveTo(p.x + i, t); ctx.lineTo(p.x + i + 36, b); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p.x + i + 36, t); ctx.lineTo(p.x + i, b); ctx.stroke();
      }
      const g = ctx.createLinearGradient(l, 0, r, 0);
      g.addColorStop(0, 'rgba(60,30,0,.35)'); g.addColorStop(0.35, 'rgba(255,220,150,.12)'); g.addColorStop(1, 'rgba(60,30,0,.4)');
      ctx.fillStyle = g; ctx.fillRect(l, t, 52, 36);
      ctx.restore();
      line(ctx, l, t, l + 1, b, 4, '#6b3f10'); line(ctx, r, t, r - 1, b, 4, '#6b3f10'); line(ctx, l + 1, b, r - 1, b, 4, '#6b3f10');
      line(ctx, l - 2, t, r + 2, t, 4.4, '#6b3f10'); line(ctx, l - 2, t, r + 2, t, 2.6, '#f2b65c');
    },
  };

  // fx: { squash } fuer das Trampolin; flat = ohne Schatten (Geisterteile)
  R.part = function (ctx, p, time, running, on, fx, flat) {
    shadowsOn = !flat;
    draw[p.type](ctx, p, time || 0, !!running, !!on, fx);
    shadowsOn = true; sh(ctx, false);
  };

  // Kabel vom Geraet zur Steckdose (haengt leicht durch)
  R.cable = function (ctx, x1, y1, x2, y2, live, time) {
    const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + 14;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x1, y1 + 2); ctx.quadraticCurveTo(mx, my + 2, x2, y2 + 2); ctx.stroke();
    ctx.strokeStyle = live ? '#ffd84d' : '#1a2027'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
    if (live) { // Strom wandert sichtbar durchs Kabel
      ctx.strokeStyle = '#fffbe0'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 9]); ctx.lineDashOffset = (time || 0) * 40;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
      ctx.setLineDash([]);
    }
  };
  // Hinweis "kein Strom" ueber einem Geraet
  R.noPower = function (ctx, x, y, time) {
    const s = 1 + Math.sin((time || 0) * 5) * 0.12;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    disc(ctx, 0, 0, 8.5, '#2a1215'); disc(ctx, 0, 0, 7.4, '#ff5a4d');
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.moveTo(1.6, -5.4); ctx.lineTo(-3, 0.8); ctx.lineTo(-0.2, 0.8);
    ctx.lineTo(-1.6, 5.4); ctx.lineTo(3, -0.8); ctx.lineTo(0.2, -0.8); ctx.closePath(); ctx.fill();
    ctx.restore();
  };
  // Kabelreichweite einer Steckdose (beim Platzieren von Geraeten)
  R.range = function (ctx, x, y, ok, time) {
    ctx.fillStyle = ok ? 'rgba(130,255,140,.10)' : 'rgba(255,255,255,.07)';
    ctx.beginPath(); ctx.arc(x, y, T.POWER_RANGE, 0, TAU); ctx.fill();
    ctx.strokeStyle = ok ? 'rgba(150,255,160,.9)' : 'rgba(255,255,255,.65)'; ctx.lineWidth = 1.3;
    ctx.setLineDash([5, 5]); ctx.lineDashOffset = -(time || 0) * 10;
    ctx.beginPath(); ctx.arc(x, y, T.POWER_RANGE, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  };
  // Windzone eines Ventilators im Baumodus
  R.windZone = function (ctx, f, strong, time) {
    const x0 = f.dir > 0 ? f.x : f.x + f.w, x1 = f.dir > 0 ? f.x + f.w : f.x;
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, 'rgba(220,245,255,' + (strong ? 0.34 : 0.18) + ')'); g.addColorStop(1, 'rgba(220,245,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(f.x, f.y, f.w, f.h, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(235,250,255,' + (strong ? 0.75 : 0.4) + ')'; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < 4; i++) {
      const u = (i + ((time || 0) * 0.5) % 1) / 4, x = x0 + (x1 - x0) * u;
      ctx.globalAlpha = 1 - u;
      ctx.beginPath(); ctx.moveTo(x - 4 * f.dir, f.y + 10); ctx.lineTo(x + 3 * f.dir, f.y + f.h / 2); ctx.lineTo(x - 4 * f.dir, f.y + f.h - 10); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
  // Huepfender Pfeil ueber dem Ziel
  R.goalMarker = function (ctx, x, y, time) {
    const o = Math.sin(time * 4) * 3;
    ctx.save(); ctx.translate(x, y + o);
    ctx.fillStyle = '#ffd84d'; ctx.strokeStyle = '#5a3a05'; ctx.lineWidth = 1.4; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-3.5, -16); ctx.lineTo(3.5, -16); ctx.lineTo(3.5, -7); ctx.lineTo(8, -7);
    ctx.lineTo(0, 1); ctx.lineTo(-8, -7); ctx.lineTo(-3.5, -7); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  };
  // Pulsierender Ring um ein Ziel (Lampe)
  R.goalRing = function (ctx, x, y, time) {
    const u = (time * 0.8) % 1;
    ctx.strokeStyle = 'rgba(255,216,77,' + (1 - u) + ')'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 14 + u * 12, 0, TAU); ctx.stroke();
  };

  // ---------- Koerper ----------
  function eyes(ctx, b, dx, dy, s, time, mood) {
    const sp = Math.hypot(b.vx, b.vy), lx = sp > 8 ? (b.vx / sp) * 1.1 : 0, ly = sp > 8 ? (b.vy / sp) * 0.9 : 0;
    const blink = ((time || 0) * 0.5 + b.r * 0.37 + 1) % 3 < 0.09;
    for (const e of [-1, 1]) {
      const ex = b.x + e * dx * s + lx * 0.5, ey = b.y + dy * s + ly * 0.4;
      if (blink || mood === 'sleep') { line(ctx, ex - 1.6 * s, ey, ex + 1.6 * s, ey, 0.9, '#20140f'); continue; }
      oval(ctx, ex, ey, 2.2 * s, 2.5 * s, '#fff');
      disc(ctx, ex + lx, ey + ly, 1.15 * s, '#20140f');
      if (mood === 'grumpy') line(ctx, ex - 2.4 * s * e, ey - 3.4 * s, ex + 1.8 * s * e, ey - 2.2 * s, 1.1, '#0d1013');
    }
    return sp;
  }
  R.ball = function (ctx, b, time) {
    if (b.kind === 'balloon') {
      ctx.strokeStyle = '#f1f1f1'; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(b.x, b.y + b.r + 2);
      ctx.quadraticCurveTo(b.x + 3 - b.vx * 0.02, b.y + b.r + 8, b.x - b.vx * 0.03, b.y + b.r + 14); ctx.stroke();
      sh(ctx, true); oval(ctx, b.x, b.y, b.r - 1, b.r, '#5a2386'); sh(ctx, false);
      const g = ctx.createRadialGradient(b.x - 3, b.y - 4, 1, b.x, b.y, b.r);
      g.addColorStop(0, '#d79bff'); g.addColorStop(0.6, '#a653dc'); g.addColorStop(1, '#7b34ad');
      oval(ctx, b.x, b.y, b.r - 2, b.r - 1, g);
      ctx.fillStyle = '#7b34ad';
      ctx.beginPath(); ctx.moveTo(b.x - 2.5, b.y + b.r + 2.5); ctx.lineTo(b.x, b.y + b.r - 1); ctx.lineTo(b.x + 2.5, b.y + b.r + 2.5); ctx.fill();
      eyes(ctx, b, 3.2, -0.5, 1, time);
      ctx.strokeStyle = '#3d1560'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(b.x, b.y + 3, 2.6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      oval(ctx, b.x - 4.5, b.y - 5.5, 1.6, 2.6, 'rgba(255,255,255,.6)', 0.6);
      return;
    }
    if (b.kind === 'heavy') {
      sh(ctx, true); disc(ctx, b.x, b.y, b.r, '#0d1013'); sh(ctx, false);
      const g = ctx.createRadialGradient(b.x - 3, b.y - 4, 1, b.x, b.y, b.r);
      g.addColorStop(0, '#b9c6d2'); g.addColorStop(0.5, '#6f7d8a'); g.addColorStop(1, '#3a444e');
      disc(ctx, b.x, b.y, b.r - 1.2, g);
      const a = b.rot || 0; // Nieten zeigen die Drehung
      for (let i = 0; i < 6; i++) disc(ctx, b.x + Math.cos(a + (i * TAU) / 6) * (b.r - 2.8), b.y + Math.sin(a + (i * TAU) / 6) * (b.r - 2.8), 0.9, '#1a2027');
      eyes(ctx, b, 3, -0.6, 0.95, time, 'grumpy');
      line(ctx, b.x - 2, b.y + 4, b.x + 2, b.y + 4, 1, '#0d1013');
      return;
    }
    sh(ctx, true); disc(ctx, b.x, b.y, b.r, '#6e150f'); sh(ctx, false);
    const g = ctx.createRadialGradient(b.x - 2.5, b.y - 3, 1, b.x, b.y, b.r);
    g.addColorStop(0, '#ff8d7a'); g.addColorStop(0.55, '#ee4536'); g.addColorStop(1, '#bf2a1f');
    disc(ctx, b.x, b.y, b.r - 1.1, g);
    const sp = eyes(ctx, b, 2.9, -1.2, 1, time);
    if (sp > 260) oval(ctx, b.x, b.y + 3.6, 1.5, 1.9, '#5a0f0a');            // staunt bei Tempo
    else { ctx.strokeStyle = '#5a0f0a'; ctx.lineWidth = 1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(b.x, b.y + 2, 2.6, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); }
  };

  // ---------- Hintergrund ----------
  function gear(ctx, x, y, r, teeth, rot) {
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a0 = rot + (i * Math.PI) / teeth, a1 = rot + ((i + 1) * Math.PI) / teeth, rr = i % 2 ? r : r * 0.82;
      ctx.lineTo(x + Math.cos(a0) * rr, y + Math.sin(a0) * rr); ctx.lineTo(x + Math.cos(a1) * rr, y + Math.sin(a1) * rr);
    }
    ctx.closePath(); ctx.moveTo(x + r * 0.3, y); ctx.arc(x, y, r * 0.3, 0, TAU, true); ctx.fill('evenodd');
  }
  function paintBg(ctx, th) {
    const W = T.FIELD_W, H = T.FIELD_H, F = T.FLOOR_Y;
    const g = ctx.createLinearGradient(0, 0, 0, F);
    g.addColorStop(0, th.top); g.addColorStop(1, th.bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.045)'; // Zahnraeder als Wandbild
    gear(ctx, 540, 110, 90, 12, 0.2); gear(ctx, 432, 196, 46, 8, 0.5); gear(ctx, 96, 300, 70, 10, 0.1);
    const l = ctx.createRadialGradient(150, 40, 10, 150, 40, 360); // Lichtfleck
    l.addColorStop(0, 'rgba(255,255,255,.2)'); l.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = l; ctx.fillRect(0, 0, W, F);
    for (let y = 16; y < F - 4; y += 16) for (let x = 16; x < W; x += 16) { // Lochwand
      ctx.fillStyle = th.dot; ctx.beginPath(); ctx.arc(x, y, 1.3, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.beginPath(); ctx.arc(x + 0.5, y + 0.9, 0.7, 0, TAU); ctx.fill();
    }
    const v = ctx.createLinearGradient(0, F - 60, 0, F); // Schatten ueber dem Boden
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.22)');
    ctx.fillStyle = v; ctx.fillRect(0, F - 60, W, 60);
    ctx.fillStyle = th.floor; ctx.fillRect(0, F, W, H - F);
    ctx.fillStyle = th.plank; for (let x = 40; x < W; x += 80) ctx.fillRect(x, F + 2, 1.2, H - F);
    ctx.fillStyle = th.edge; ctx.fillRect(0, F, W, 1.8);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(0, H - 1.6, W, 1.6);
  }
  const bgCache = new Map();
  R.background = function (ctx, theme) {
    const th = R.THEMES[theme || 0], c = ctx.canvas, key = (theme || 0) + ':' + c.width + 'x' + c.height;
    let img = bgCache.get(key);
    if (!img && typeof document !== 'undefined') {
      if (bgCache.size > 16) bgCache.clear();
      img = document.createElement('canvas'); img.width = c.width; img.height = c.height;
      const b = img.getContext('2d'), k = c.width / T.FIELD_W;
      b.setTransform(k, 0, 0, k, 0, 0); paintBg(b, th);
      bgCache.set(key, img);
    }
    if (!img) { paintBg(ctx, th); return; }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(img, 0, 0); ctx.restore();
  };

  // ---------- Markierungen ----------
  R.selection = function (ctx, p, ok, time) {
    const d = T.PARTS[p.type];
    ctx.setLineDash([5, 4]); ctx.lineDashOffset = -(time || 0) * 14;
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(p.x - d.w / 2 - 4, p.y - d.h / 2 - 4, d.w + 8, d.h + 8, 5); ctx.stroke();
    ctx.strokeStyle = ok ? '#fff6a8' : '#ff6a5c'; ctx.lineWidth = 1.5;
    ctx.stroke(); ctx.setLineDash([]);
  };
  // Geisterteil: zeigt, wohin ein Teil gehoert (Tutorial, Loesungshinweis)
  R.ghost = function (ctx, p, time) {
    const d = T.PARTS[p.type], a = 0.45 + Math.sin((time || 0) * 4) * 0.15;
    ctx.globalAlpha = a; R.part(ctx, p, 0, false, false, null, true); ctx.globalAlpha = 1;
    ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(255,255,255,' + (a + 0.3) + ')'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(p.x - d.w / 2 - 3, p.y - d.h / 2 - 3, d.w + 6, d.h + 6, 5); ctx.stroke(); ctx.setLineDash([]);
  };

  // ---------- Effekte ----------
  // Teilchen: { x, y, vx, vy, life, max, color, size, kind: 'dot' | 'confetti' | 'spark', rot }
  R.particles = function (ctx, list) {
    for (const q of list) {
      const u = q.life / q.max;
      ctx.globalAlpha = Math.min(1, u * 2.5);
      ctx.fillStyle = q.color;
      if (q.kind === 'confetti') {
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillRect(-q.size, -q.size * 0.45 * Math.cos(q.rot * 2.3), q.size * 2, q.size * 0.9 * Math.cos(q.rot * 2.3)); ctx.restore();
      } else if (q.kind === 'spark') {
        ctx.strokeStyle = q.color; ctx.lineWidth = q.size; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 0.03, q.y - q.vy * 0.03); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(q.x, q.y, q.size * (0.5 + u * 0.5), 0, TAU); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
