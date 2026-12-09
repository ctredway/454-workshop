// Nest parts (nesting.js), through its panel: Copies of each, and As many as fit. Clint, 2026-12-09: a pad on 48 × 32 in
// material only turned 90°, as 20 typed in Copies of each needed Apply to all pressed; and he wanted to know how many fit.
// On Design's real sources:
//   node --test 'apps/design/test/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadDesign } from './harness.mjs';

const D = loadDesign({ cam: true });
D.run = (code) => vm.runInContext(code, D);
const el = (id) => D.document.getElementById(id);
const later = (ms = 60) => new Promise((r) => setTimeout(r, ms));
const IN = 25.4;
let toasts = [];
D.toast = (k, t, b) => { toasts.push(k + ' | ' + t + ' | ' + b); };

// a pad like Clint's: pointed at both ends, 49 wide and 139 long, as a polyline of many points
function pad(x = 0, y = 0, w = 49.1, h = 139) {
  const pts = [];
  for (let i = 0; i < 160; i++) {
    const a = (i / 160) * 2 * Math.PI, s = Math.sin(a), c = Math.cos(a);
    pts.push([x + w / 2 + (w / 2) * Math.sign(c) * Math.abs(c) ** 0.8, y + h / 2 + (h / 2) * s]);
  }
  return { t: 'poly', closed: true, pts, layer: 'L1' };
}
function drawing(ents, w = 48 * IN, h = 32 * IN) {
  D.DOC.stock = { w, h, t: 19, origin: 'fl', zero: 'top', units: 'in' };
  D.DOC.layers = [{ id: 'L1', name: 'Layer 1', visible: true, locked: false }]; D.DOC.activeLayer = 'L1';
  D.DOC.ents = ents; D.DOC.toolpaths = []; D.SEL = [];
  D.run('UICFG.nestGap = 4; UICFG.nestMargin = 5; UICFG.nestRot = "any"; UICFG.nestFill = false; NEST_FILL_MAX = 2000; 1');
  D.syncStockUI(); toasts = [];
}
async function nest(set = () => {}) {
  el('nestBtn').click();
  assert.ok(!el('nestModal').hidden, 'the panel opens');
  set();
  el('nestGo').click();
  await later(30);
  for (let i = 0; i < 400 && !el('nestModal').hidden; i++) await later(25);
  await later(30);
}
const fill = () => { el('nestFill').checked = true; el('nestFill').dispatchEvent(new D.Event('change')); };
const pts = (e) => e.pts.map(([x, y]) => [x, y]);
const box = (p) => p.reduce((b, [x, y]) => ({ x0: Math.min(b.x0, x), y0: Math.min(b.y0, y), x1: Math.max(b.x1, x), y1: Math.max(b.y1, y) }), { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity });
function segDist([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0;
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
function gapBetween(a, b) {
  let d = Infinity;
  for (const [p, q] of [[a, b], [b, a]]) for (const v of p) for (let i = 0; i < q.length; i++) d = Math.min(d, segDist(v, q[i], q[(i + 1) % q.length]));
  return d;
}
// every part on the material inside the margin, and no two closer than the spacing (less a hair for chords)
function checkLayout(margin = 5, gap = 4) {
  const shapes = D.DOC.ents.map(pts), boxes = shapes.map(box), s = D.stockRect();
  boxes.forEach((b, i) => assert.ok(b.x0 >= s.x0 + margin - 0.05 && b.y0 >= s.y0 + margin - 0.05 && b.x1 <= s.x1 - margin + 0.05 && b.y1 <= s.y1 - margin + 0.05, 'part ' + i + ' inside the margin: ' + JSON.stringify(b)));
  let closest = Infinity;
  for (let i = 0; i < shapes.length; i++) for (let j = i + 1; j < shapes.length; j++) {
    const A = boxes[i], B = boxes[j];
    if (A.x0 > B.x1 + gap || B.x0 > A.x1 + gap || A.y0 > B.y1 + gap || B.y0 > A.y1 + gap) continue;
    closest = Math.min(closest, gapBetween(shapes[i], shapes[j]));
  }
  assert.ok(closest >= gap - 0.05, 'no two parts closer than the spacing: ' + closest.toFixed(3));
  return closest;
}

test('Copies of each takes effect as it’s typed: 20 nests 20, with no button to press', async () => {
  drawing([pad()]);
  assert.equal(el('nestAllBtn'), null, 'Apply to all is gone');
  await nest(() => { el('nestAll').value = '20'; el('nestAll').dispatchEvent(new D.Event('input', { bubbles: true })); });
  assert.equal(D.DOC.ents.length, 20);
  assert.match(toasts.join('\n'), /^ok \| Nested 20 parts \|/m);
  checkLayout();
});

test('As many as fit fills the material, says how many, and no more would fit', async () => {
  drawing([pad()]);
  await nest(fill);
  const n = D.DOC.ents.length;
  assert.ok(n > 80, 'a 48 × 32 in board holds many pads: ' + n);
  assert.match(toasts.join('\n'), new RegExp('^ok \\| ' + n + ' copies fit \\| About \\d+% of the usable material is covered\\. Undo puts everything back\\.$', 'm'));
  checkLayout();
  assert.equal(D.UICFG.nestFill, true, 'remembered for next time');
  D.run('UICFG.nestFill = false; uiCfgLoad(); 1');
  assert.equal(D.UICFG.nestFill, true, 'and read back after a restart');
  // the same nesting asked for one more copy than that can't place it
  drawing([pad()]);
  await nest(() => { el('nestFill').checked = false; el('nestAll').value = String(n + 1); el('nestAll').dispatchEvent(new D.Event('input', { bubbles: true })); });
  assert.match(toasts.join('\n'), /^warn \| 1 part didn’t fit \|/m, 'one more than it said doesn’t fit');
  // and Undo takes the copies away
  drawing([pad()]);
  await nest(fill);
  D.doUndo();
  assert.equal(D.DOC.ents.length, 1);
});

test('As many as fit greys out the copies boxes, and they come back when it’s unticked', () => {
  drawing([pad(), pad(200, 0)]);
  el('nestBtn').click();
  const boxes = () => [el('nestAll'), ...el('nestList').querySelectorAll('input')].map((b) => b.disabled);
  assert.deepEqual(boxes(), [false, false, false]);
  fill();
  assert.deepEqual(boxes(), [true, true, true]);
  el('nestFill').checked = false; el('nestFill').dispatchEvent(new D.Event('change'));
  assert.deepEqual(boxes(), [false, false, false]);
  el('nestCancel').click();
});

test('several parts take turns, and the message says how many of each', async () => {
  const sq = { t: 'rect', x: 400, y: 0, w: 100, h: 100, layer: 'L1' };
  drawing([pad(), sq], 24 * IN, 12 * IN);
  await nest(fill);
  const pads = D.DOC.ents.filter((e) => e.t === 'poly').length, squares = D.DOC.ents.filter((e) => e.t === 'rect').length;
  assert.ok(pads > 1 && squares > 1, `both: ${pads} pads, ${squares} squares`);
  assert.ok(Math.min(pads, squares) * 3 >= Math.max(pads, squares), `taking turns, neither is crowded out: ${pads} and ${squares}`);
  assert.match(toasts.join('\n'), new RegExp(`^ok \\| ${pads + squares} parts fit \\| ${pads} of Part 1, ${squares} of Part 2\\. About`, 'm'));
});

test('a part bigger than the material: said, and nothing moves', async () => {
  const big = { t: 'rect', x: 0, y: 0, w: 900, h: 50, layer: 'L1' };
  drawing([big], 600, 400);
  await nest(() => { fill(); el('nestRot').value = 'none'; });
  assert.deepEqual([D.DOC.ents.length, D.DOC.ents[0].x, D.DOC.ents[0].y], [1, 0, 0]);
  assert.match(toasts.join('\n'), /^warn \| It doesn’t fit \| The part doesn’t fit on the material with this spacing and edge margin\. Nothing was moved\./m);
});

test('it stops at the most it will make, and says there may be room for more', async () => {
  drawing([pad()]);
  D.run('NEST_FILL_MAX = 5; 1');
  await nest(fill);
  assert.equal(D.DOC.ents.length, 5);
  assert.match(toasts.join('\n'), /^ok \| 5 copies fit \| Stopped at 5: there may be room for more\./m);
});
