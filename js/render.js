// TinkerClick – Zeichnen (eigene, prozedurale Grafik)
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
    fan(ctx, p, time, running, on) {
      running = running && on;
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
    socket(ctx, p, time, running, on) {
      rrect(ctx, p.x - 9, p.y - 9, 18, 18, 3, '#e9e2cf', '#6f6857');
      ctx.fillStyle = '#3a3a3a';
      ctx.fillRect(p.x - 4.5, p.y - 3, 2.4, 5); ctx.fillRect(p.x + 2.1, p.y - 3, 2.4, 5);
      ctx.fillStyle = on ? '#6fe06a' : '#7a2f2a';
      ctx.beginPath(); ctx.arc(p.x, p.y + 5.5, 1.6, 0, 7); ctx.fill();
    },
    switch(ctx, p, time, running, on) {
      const up = p.y < 40 ? -1 : 1; // Deckenschalter zeigt nach unten
      rrect(ctx, p.x - 15, p.y - 3, 30, 7, 2, '#7d8894', '#2e353c');
      rrect(ctx, p.x - 8, p.y + (up > 0 ? (on ? -5 : -8) : 4), 16, on ? 3 : 6, 2, on ? '#58c65a' : '#d8453b', '#2e353c');
    },
    hamster(ctx, p, time, running, on) {
      rrect(ctx, p.x - 22, p.y - 20, 44, 40, 4, '#253340', '#9aa5b0');
      const a = on ? time * 9 : 0;
      ctx.strokeStyle = '#c9d2da'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(p.x, p.y - 1, 15, 0, 7); ctx.stroke();
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const q = a + (i * Math.PI) / 4;
        ctx.beginPath(); ctx.moveTo(p.x - Math.cos(q) * 15, p.y - 1 - Math.sin(q) * 15);
        ctx.lineTo(p.x + Math.cos(q) * 15, p.y - 1 + Math.sin(q) * 15); ctx.stroke();
      }
      // eigener kleiner Hamster: runder Koerper, Ohr, Auge
      const bob = on ? Math.sin(time * 18) * 1.2 : 0, by = p.y + 7 + bob;
      ctx.fillStyle = '#d9a35c';
      ctx.beginPath(); ctx.ellipse(p.x, by, on ? 8.5 : 9.5, on ? 5.5 : 4.5, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#f3dcb5';
      ctx.beginPath(); ctx.ellipse(p.x + 1, by + 2, 5, 2.4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#b97f3e';
      ctx.beginPath(); ctx.arc(p.x + 4, by - 4.5, 2, 0, 7); ctx.fill();
      if (on) {
        ctx.fillStyle = '#1b1b1b'; ctx.beginPath(); ctx.arc(p.x + 6, by - 1.5, 1, 0, 7); ctx.fill();
        const leg = Math.sin(time * 30) * 3;
        line(ctx, p.x - 4, by + 4, p.x - 4 + leg, by + 7, 1.6, '#b97f3e');
        line(ctx, p.x + 4, by + 4, p.x + 4 - leg, by + 7, 1.6, '#b97f3e');
      } else {
        line(ctx, p.x + 5, by - 1.5, p.x + 7.5, by - 1.5, 1, '#1b1b1b'); // geschlossenes Auge
        ctx.fillStyle = '#cfd8e0'; ctx.font = 'bold 7px sans-serif'; ctx.fillText('z', p.x + 10, p.y - 6);
        ctx.font = 'bold 5px sans-serif'; ctx.fillText('z', p.x + 15, p.y - 11);
      }
    },
    lamp(ctx, p, time, running, on) {
      if (on) {
        const g = ctx.createRadialGradient(p.x, p.y + 4, 2, p.x, p.y + 4, 34);
        g.addColorStop(0, 'rgba(255,236,150,.75)'); g.addColorStop(1, 'rgba(255,236,150,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y + 4, 34, 0, 7); ctx.fill();
      }
      rrect(ctx, p.x - 5, p.y - 15, 10, 8, 2, '#8d99a6', '#2e353c');
      ctx.fillStyle = on ? '#ffe680' : '#59636e'; ctx.strokeStyle = '#2e353c'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(p.x, p.y + 4, 9.5, 0, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = on ? '#fff8d0' : '#8d99a6'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(p.x - 3, p.y - 4); ctx.lineTo(p.x - 2, p.y + 4); ctx.lineTo(p.x, p.y + 1);
      ctx.lineTo(p.x + 2, p.y + 4); ctx.lineTo(p.x + 3, p.y - 4); ctx.stroke();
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

  R.part = function (ctx, p, time, running, on) { draw[p.type](ctx, p, time || 0, !!running, !!on); };

  // Kabel vom Geraet zur Steckdose (haengt leicht durch)
  R.cable = function (ctx, x1, y1, x2, y2, live) {
    ctx.strokeStyle = live ? '#f2d24b' : '#11161b'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 14, x2, y2); ctx.stroke();
  };
  // Hinweis "kein Strom" ueber einem Geraet
  R.noPower = function (ctx, x, y) {
    ctx.fillStyle = '#ff5a4d';
    ctx.beginPath(); ctx.moveTo(x + 2, y - 8); ctx.lineTo(x - 4, y + 1); ctx.lineTo(x, y + 1);
    ctx.lineTo(x - 2, y + 8); ctx.lineTo(x + 4, y - 1); ctx.lineTo(x, y - 1); ctx.closePath(); ctx.fill();
  };

  R.ball = function (ctx, b) {
    if (b.kind === 'balloon') {
      line(ctx, b.x, b.y + b.r + 2, b.x + 2, b.y + b.r + 12, 0.8, '#d8d8d8');
      ctx.fillStyle = '#6a2f8f'; ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r - 1, b.r, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#a45bd0'; ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r - 2.2, b.r - 1.2, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.moveTo(b.x - 2.5, b.y + b.r + 2.5); ctx.lineTo(b.x, b.y + b.r - 1); ctx.lineTo(b.x + 2.5, b.y + b.r + 2.5); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(b.x - 3.5, b.y - 4, 2, 3.2, 0.5, 0, 7); ctx.fill();
      return;
    }
    if (b.kind === 'heavy') {
      ctx.fillStyle = '#14181d'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
      ctx.fillStyle = '#4b5661'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r - 1.2, 0, 7); ctx.fill();
      const a = b.rot || 0;
      for (const o of [0, 2.1, 4.2]) {
        ctx.fillStyle = '#14181d'; ctx.beginPath();
        ctx.arc(b.x + Math.cos(a + o) * b.r * 0.5, b.y + Math.sin(a + o) * b.r * 0.5, 1.3, 0, 7); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.2, 0, 7); ctx.fill();
      return;
    }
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
