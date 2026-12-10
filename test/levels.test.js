// Prueft fuer jedes Level: ohne Teile nicht geloest, mit der Referenzloesung schon.
require('../js/sim.js'); require('../js/parts.js'); require('../js/levels.js');
const T = globalThis.TM;
function run(level, placed, secs, trace) {
  const w = T.buildWorld(level, placed);
  for (let i = 0; i < secs / T.DT && !w.won; i++) {
    T.step(w, T.DT);
    if (trace && i % 30 === 0) { const b = w.balls[0]; console.log(w.time.toFixed(2), b.x.toFixed(0), b.y.toFixed(0), b.vx.toFixed(0), b.vy.toFixed(0)); }
  }
  return w;
}
let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
for (const level of T.LEVELS) {
  const empty = run(level, [], 30);
  ok(!empty.won, `Level ${level.id}: ohne Teile nicht geloest`);
  const placed = [];
  let valid = true;
  for (const p of level.solution) { if (!T.validPlacement(level, placed, p, -1)) valid = false; placed.push(p); }
  ok(valid, `Level ${level.id}: Referenzloesung ist gueltig platzierbar`);
  const used = {};
  for (const p of level.solution) used[p.type] = (used[p.type] || 0) + 1;
  ok(Object.keys(used).every((k) => used[k] <= (level.inventory[k] || 0)), `Level ${level.id}: Loesung passt ins Inventar`);
  const solved = run(level, level.solution, 30, process.argv.includes('--trace'));
  ok(solved.won, `Level ${level.id}: Referenzloesung gewinnt (t=${solved.time.toFixed(2)}s)`);
}
process.exit(fail ? 1 : 0);
