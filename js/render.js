// Kettenwerk – Zeichnen (eigene, prozedurale Grafik)
(function (G) {
  'use strict';
  const T = G.TM;
  const R = (T.Render = {});

  function line(ctx, ax, ay, bx, by, w, color) {
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  }
  function rrect(ctx, x, y, w, h, r, fill, stroke) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
  }
  function wood(ctx, ax, ay, bx, by, t) {
    line(ctx, ax, ay, bx, by, t * 2 + 2, '#5a3518');
    line(ctx, ax, ay, bx, by, t * 2, '#c88a4a');
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L, ny = dx / L, o = -t * 0.45;
    const s = ny > 0 ? -1 : 1; // Glanzlicht immer auf der Oberseite
    line(ctx, ax + nx * o * -s, ay + ny * o * -s, bx + nx * o * -s, by + ny * o * -s, 1.2, '#e9b877');
    ctx.fillStyle = '#5a3518';
    for (const u of [0.04, 0.96]) { ctx.beginPath(); ctx.arc(ax + dx * u, ay + dy * u, 1.1, 0, 7); ctx.fill(); }
  }

  const draw = {
    beam(ctx, p) { wood(ctx, p.x1, p.y1, p.x2, p.y2, p.t || 3); },
    ramp(ctx, p) {
      const d = p.flip ? -1 : 1;
      wood(ctx, p.x - 37 * d, p.y - 10, p.x + 37 * d, p.y + 10, 3);
    },
    trampoline(ctx, p) {
      line(ctx, p.x - 18, p.y - 3, p.x - 22, p.y + 10, 2.5, '#8d99a6');
      line(ctx, p.x + 18, p.y - 3, p.x + 22, p.y + 10, 2.5, '#8d99a6');
      line(ctx, p.x - 21, p.y - 6, p.x + 21, p.y - 6, 8, '#1d4f91');
      line(ctx, p.x - 21, p.y - 6, p.x + 21, p.y - 6, 6, '#3f8fe0');
      line(ctx, p.x - 16, p.y - 7.5, p.x + 16, p.y - 7.5, 1.2, '#a9d2ff');
    },
    conveyor(ctx, p, time, running) {
      const dir = p.flip ? -1 : 1;
      line(ctx, p.x - 41, p.y, p.x + 41, p.y, 16, '#1b1f24');
      line(ctx, p.x - 41, p.y, p.x + 41, p.y, 13, '#59636e');
      line(ctx, p.x - 41, p.y, p.x + 41, p.y, 7, '#2a3037');
      const off = running ? (time * 90 * dir) % 14 : 0;
      ctx.save();
      ctx.beginPath(); ctx.rect(p.x - 44, p.y - 4, 88, 8); ctx.clip();
      ctx.strokeStyle = '#f2b84b'; ctx.lineWidth = 1.6; ctx.lineCap = 'butt';
      for (let x = -56 + off; x < 56; x += 14) {
        ctx.beginPath();
        ctx.moveTo(p.x + x - 3 * dir, p.y - 3); ctx.lineTo(p.x + x + 2 * dir, p.y); ctx.lineTo(p.x + x - 3 * dir, p.y + 3);
        ctx.stroke();
      }
      ctx.restore();
      for (const ex of [-41, 41]) {
        ctx.fillStyle = '#aeb7c0'; ctx.beginPath(); ctx.arc(p.x + ex, p.y, 3.2, 0, 7); ctx.fill();
        ctx.fillStyle = '#1b1f24'; ctx.beginPath(); ctx.arc(p.x + ex, p.y, 1, 0, 7); ctx.fill();
      }
    },
    fan(ctx, p, time, running) {
      const dir = p.flip ? -1 : 1;
      if (running) { // Windstriche
        ctx.strokeStyle = 'rgba(200,230,255,.35)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
        for (let i = 0; i < 5; i++) {
          const ph = (time * 1.6 + i * 0.37) % 1, y = p.y - 14 + i * 7;
          const x = p.x + dir * (18 + ph * 110);
          ctx.globalAlpha = 1 - ph;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dir * 12, y); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      rrect(ctx, p.x - 15, p.y - 17, 30, 34, 5, '#4e8f7a', '#1f4034');
      rrect(ctx, p.x - 11, p.y - 13, 22, 26, 3, '#17302a');
      const squash = Math.abs(Math.cos(running ? time * 22 : 0.6));
      ctx.fillStyle = '#d9e4e0';
      ctx.beginPath(); ctx.ellipse(p.x, p.y - 6, 2 + 5 * squash, 6, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 6, 2 + 5 * (1 - squash), 6, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#f2b84b'; ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, 7); ctx.fill();
      // Pfeil fuer die Blasrichtung
      ctx.fillStyle = '#f2b84b';
      ctx.beginPath(); ctx.moveTo(p.x + dir * 19, p.y); ctx.lineTo(p.x + dir * 15, p.y - 4); ctx.lineTo(p.x + dir * 15, p.y + 4); ctx.fill();
    },
    basket(ctx, p) {
      const l = p.x - 26, r = p.x + 26, t = p.y - 18, b = p.y + 18;
      ctx.save();
      ctx.beginPath(); ctx.moveTo(l, t); ctx.lineTo(r, t); ctx.lineTo(r, b); ctx.lineTo(l, b); ctx.closePath();
      ctx.fillStyle = '#b5762c'; ctx.fill(); ctx.clip();
      ctx.strokeStyle = '#7b4a14'; ctx.lineWidth = 1;
      for (let i = -60; i < 60; i += 7) {
        ctx.beginPath(); ctx.moveTo(p.x + i, t); ctx.lineTo(p.x + i + 36, b); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p.x + i + 36, t); ctx.lineTo(p.x + i, b); ctx.stroke();
      }
      ctx.restore();
      line(ctx, l, t, l, b, 4, '#6b3f10'); line(ctx, r, t, r, b, 4, '#6b3f10'); line(ctx, l, b, r, b, 4, '#6b3f10');
      line(ctx, l - 2, t, r + 2, t, 3, '#e3a34d');
    },
  };

  R.part = function (ctx, p, time, running) { draw[p.type](ctx, p, time || 0, !!running); };

  R.ball = function (ctx, b) {
    ctx.fillStyle = '#7d1d17'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
    ctx.fillStyle = '#e04a3f'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r - 1.2, 0, 7); ctx.fill();
    const a = b.rot || 0; // Streifen zeigt die Drehung
    line(ctx, b.x - Math.cos(a) * (b.r - 2.5), b.y - Math.sin(a) * (b.r - 2.5),
              b.x + Math.cos(a) * (b.r - 2.5), b.y + Math.sin(a) * (b.r - 2.5), 1.6, '#ffd9a0');
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.22, 0, 7); ctx.fill();
  };

  R.background = function (ctx) {
    const W = T.FIELD_W, H = T.FIELD_H, F = T.FLOOR_Y;
    ctx.fillStyle = '#22303f'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#2c3d50'; // Lochwand
    for (let y = 16; y < F; y += 16) for (let x = 16; x < W; x += 16) ctx.fillRect(x - 1, y - 1, 2, 2);
    ctx.fillStyle = '#6d5a43'; ctx.fillRect(0, F, W, H - F);
    ctx.fillStyle = '#8f7757'; ctx.fillRect(0, F, W, 2);
  };

  R.selection = function (ctx, p, ok) {
    const d = T.PARTS[p.type];
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = ok ? '#f2e9a0' : '#ff5a4d'; ctx.lineWidth = 1.2;
    ctx.strokeRect(p.x - d.w / 2 - 3, p.y - d.h / 2 - 3, d.w + 6, d.h + 6);
    ctx.setLineDash([]);
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
