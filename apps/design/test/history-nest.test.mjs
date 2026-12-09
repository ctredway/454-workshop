// Nest on the History bar (history-replay.js 'nest', nesting.js nestRedo; Design 0.175.0). Clint, 2026-12-09: "why
// can't I edit a [Nest] item in the history bar?" The step keeps Nest's settings, and Change… lays the parts out again.
// On Design's real sources:
//   node --test 'apps/design/test/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadDesign } from './harness.mjs';

const plain = (v) => JSON.parse(JSON.stringify(v));
const D = loadDesign({ cam: true });
D.run = (code) => vm.runInContext(code, D);
const el = (id) => D.document.getElementById(id);
const later = (ms = 60) => new Promise((r) => setTimeout(r, ms));
let toasts = [];
D.toast = (k, t, b) => { toasts.push(k + ' | ' + t + ' | ' + b); };
const names = () => plain(D.run('histSteps().map(function (s) { return s.name + (s.failed ? " (red)" : ""); })'));
const rects = () => plain(D.run(`DOC.ents.filter(function (e) { return e.t === 'rect'; }).map(function (e) { return [+e.x.toFixed(4), +e.y.toFixed(4), +e.w.toFixed(4), +e.h.toFixed(4)]; })`));
const circles = () => plain(D.run(`DOC.ents.filter(function (e) { return e.t === 'circle'; }).map(function (e) { return [e.cx, e.cy, e.r]; })`));

// a 400 × 300 mm sheet with one 50 × 30 rectangle on it
function setup() {
  D.run(`DOC.stock = Object.assign({}, DOC.stock, {w: 400, h: 300, t: 12, zero: 'top', origin: 'fl', units: 'mm'});
    DOC.layers = [{id: 'L1', name: 'Layer 1', visible: true, locked: false}]; DOC.activeLayer = 'L1';
    DOC.ents = []; DOC.toolpaths = []; DOC.dims = []; DOC.guides = []; DOC.tpGroups = []; DOC.images = []; DOC.params = []; delete DOC.sheets;
    UNDO = []; REDO = []; SEL = []; HIST_EDITS = []; HIST_EDITS_UNDONE = []; UICFG.stockUnits = 'mm';
    UICFG.nestGap = 4; UICFG.nestMargin = 5; UICFG.nestRot = 'none'; UICFG.nestFill = false; NEST_FILL_MAX = 2000;
    pushUndo(); DOC.ents.push({t: 'rect', x: 150, y: 120, w: 50, h: 30, layer: 'L1'}); persist(); SEL = []; 1`);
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
const copies = (n) => () => { el('nestAll').value = String(n); el('nestAll').dispatchEvent(new D.Event('input', { bubbles: true })); };
const fill = () => { el('nestFill').checked = true; el('nestFill').dispatchEvent(new D.Event('change')); };
// a step after the nest: a circle off to the side
const addCircle = () => D.run(`pushUndo(); DOC.ents.push({t: 'circle', cx: 450, cy: 50, r: 10, layer: 'L1'}); persist(); 1`);
// every rectangle inside the margin, and none closer to another than the spacing
function checkLayout(margin, gap) {
  const r = rects();
  r.forEach(([x, y, w, h], i) => assert.ok(x >= margin - 1e-6 && y >= margin - 1e-6 && x + w <= 400 - margin + 1e-6 && y + h <= 300 - margin + 1e-6, 'rectangle ' + i + ' inside the margin: ' + r[i]));
  for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
    const [ax, ay, aw, ah] = r[i], [bx, by, bw, bh] = r[j];
    const dx = Math.max(bx - (ax + aw), ax - (bx + bw), 0), dy = Math.max(by - (ay + ah), ay - (by + bh), 0);
    assert.ok(Math.hypot(dx, dy) >= gap - 1e-6, 'rectangles ' + i + ' and ' + j + ' at least ' + gap + ' apart: ' + Math.hypot(dx, dy));
  }
}

test('a Nest step can be changed: Copies of each 3 becomes 6, and the step after it stays', async () => {
  setup();
  await nest(copies(3));
  assert.equal(rects().length, 3);
  addCircle();
  assert.deepEqual(names().slice(-2), ['Nest', 'Circle']);
  const info = plain(D.run('(function () { var i = histEditInfo(histLine(), 1); return i && i.fields.map(function (f) { return [f.k, f.value]; }); })()'));
  assert.deepEqual(info, [['gap', 4], ['margin', 5], ['rot', 'none'], ['fill', false], ['each', 3]], 'its settings, as Nest was given them');
  assert.equal(D.run('histEdit(1, {gap: 4, margin: 5, rot: "none", fill: false, each: 6})'), 0, 'no step turns red');
  assert.equal(rects().length, 6);
  checkLayout(5, 4);
  assert.deepEqual(circles(), [[450, 50, 10]], 'the circle drawn after it is still there');
  assert.deepEqual(names().slice(-2), ['Nest', 'Circle']);
  D.run('doUndo(); 1');
  assert.equal(rects().length, 3, 'Undo takes the change back');
});

test('done again with nothing changed, a nest gives exactly what it gave', async () => {
  setup();
  await nest(copies(5));
  addCircle();
  const before = plain(D.run('histLine().s.map(histJoin)'));
  assert.equal(D.run('(function () { var L = histLine(); var f = histReplay(L, 0); window.__after = L.s.map(histJoin); return f; })()'), 0);
  assert.deepEqual(plain(D.run('__after')), before);
});

test('spacing, margin and As many as fit: changed, it lays out as Nest itself would with those settings', async () => {
  setup();
  await nest(copies(2));
  assert.equal(D.run('histEdit(1, {gap: 10, margin: 20, rot: "none", fill: true, each: 2})'), 0);
  const viaHistory = rects();
  checkLayout(20, 10);
  setup();
  await nest(() => { el('nestGap').value = '10'; el('nestMargin').value = '20'; fill(); });
  assert.deepEqual(viaHistory, rects(), 'the same layout as the Nest panel with those settings');
  assert.ok(viaHistory.length > 20, viaHistory.length + ' fit');
});

test('settings it can’t lay out turn the step red and leave the drawing as before it', async () => {
  setup();
  await nest(copies(3));
  addCircle();
  assert.equal(D.run('histEdit(1, {gap: 4, margin: 200, rot: "none", fill: false, each: 3})'), 1);
  assert.deepEqual(names().slice(-2), ['Nest (red)', 'Circle']);
  assert.match(plain(D.run('histLine().steps[1].failed')), /edge margin leaves no room/);
  assert.deepEqual(rects(), [[150, 120, 50, 30]], 'the rectangle as it was before the nest');
  assert.deepEqual(circles(), [[450, 50, 10]], 'the step after it is still done');
});

test('in the step’s box: Rotation and As many as fit are lists; changing them nests again', async () => {
  setup();
  await nest(copies(2));
  D.run('histEditOpen(1, null); 1');
  const box = el('histEdit');
  assert.ok(box, 'the box opens');
  const rows = [...box.querySelectorAll('.heRow')].map((r) => r.querySelector('span').textContent);
  assert.deepEqual(rows, ['Spacing', 'Edge margin', 'Rotation', 'As many as fit', 'Copies of each']);
  const sels = box.querySelectorAll('select');
  assert.deepEqual([...sels[0].options].map((o) => o.textContent), ['Any angle', '90° steps', 'None']);
  assert.equal(sels[0].value, 'none');
  assert.equal(sels[1].value, 'false');
  sels[1].value = 'true';
  [...box.querySelectorAll('button')].find((b) => b.textContent === 'Change').click();
  await later(30);
  assert.ok(rects().length > 20, 'As many as fit: ' + rects().length);
  assert.equal(plain(D.run('histLine().steps[1].recipe.fill')), true);
  // and a negative spacing is refused in the box, with nothing changed
  D.run('histEditOpen(1, null); 1');
  const inp = el('histEdit').querySelector('input');
  inp.value = '-2';
  toasts = [];
  [...el('histEdit').querySelectorAll('button')].find((b) => b.textContent === 'Change').click();
  assert.match(toasts.join('\n'), /Spacing: it comes to -2(\.0+)? mm, and it has to be 0 or more/);
  D.run('histEditClose(); 1');
});

test('a step whose parts have different copies keeps them, and has no Copies of each to change', async () => {
  setup();
  D.run(`DOC.ents.push({t: 'rect', x: 20, y: 20, w: 20, h: 20, layer: 'L1'}); persist(); 1`);
  await nest(() => { const q = el('nestList').querySelectorAll('input'); q[0].value = '2'; q[1].value = '4'; });
  const before = rects().length;
  assert.equal(before, 6);
  const keys = plain(D.run('histEditInfo(histLine(), 1).fields.map(function (f) { return f.k; })'));
  assert.deepEqual(keys, ['gap', 'margin', 'rot', 'fill']);
  assert.equal(D.run('histEdit(1, {gap: 8, margin: 5, rot: "none", fill: false})'), 0);
  assert.equal(rects().length, 6, 'still 2 and 4');
  checkLayout(5, 8);
});
