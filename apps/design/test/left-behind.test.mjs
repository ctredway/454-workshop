// A shape left behind (left-behind.js): aligning, moving by the Selection box or resizing an outline says when a shape
// inside it didn't change with it, and brings it along only if asked. And an SVG dropped in is vectors, not a picture.
// On Design's real sources:
//   node --test 'apps/design/test/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadDesign } from './harness.mjs';

const D = loadDesign({ cam: true });
const plain = (v) => JSON.parse(JSON.stringify(v));
const OUT = { t: 'poly', closed: true, layer: 'L1', pts: [[100, 100], [500, 100], [500, 400], [100, 400]] };
const IN = { t: 'poly', closed: true, layer: 'L1', pts: [[200, 150], [300, 150], [300, 250], [200, 250]] };
const FAR = { t: 'circle', layer: 'L1', cx: 900, cy: 900, r: 20 };
function start(ents, sel) {
  D.DOC.stock = Object.assign({}, D.DOC.stock, { w: 1000, h: 1000, t: 12, origin: 'corner' });
  D.DOC.layers = [{ id: 'L1', name: 'Layer 1', visible: true, locked: false }]; D.DOC.activeLayer = 'L1';
  D.DOC.ents = plain(ents); D.DOC.toolpaths = []; D.DOC.keeps = []; D.SEL = sel;
  D.DOC.ents.forEach((e) => D.entId(e)); D.MSG_LOG.length = 0;
}
const box = (i) => { const b = D.entBBox(D.DOC.ents[i]); return [b.x0, b.y0, b.x1, b.y1].map((v) => +v.toFixed(6)); };
const said = () => D.MSG_LOG.some((m) => /inside didn’t change/.test(m.title));

test('Center in material with only the outline selected: said, nothing else moved; the button brings it along', () => {
  start([IN, OUT, FAR], [1]);
  const r = D.alignSelection('mat');
  assert.ok(said()); assert.equal(r.left.left.length, 1);
  assert.deepEqual(box(1), [300, 350, 700, 650]); assert.deepEqual(box(0), [200, 150, 300, 250]);
  assert.ok(r.left.bring());
  assert.deepEqual(box(0), [400, 400, 500, 500], 'the same move');
  assert.deepEqual(box(1), [300, 350, 700, 650]); assert.deepEqual(box(2), [880, 880, 920, 920]);
  assert.equal(r.left.bring(), false, 'once only');
  D.doUndo();
  assert.deepEqual(box(0), [200, 150, 300, 250], 'one undo takes it back');
  assert.equal(r.left.bring(), false, 'and the button, pressed already, does nothing more');
});
test('nothing is said when both are selected, when it is grouped, or when nothing moved', () => {
  start([IN, OUT], [0, 1]); D.alignSelection('mat'); assert.ok(!said(), 'both selected');
  start([{ t: 'group', layer: 'L1', ents: [IN, OUT] }], [0]); D.alignSelection('mat'); assert.ok(!said(), 'a group');
  start([IN, OUT], [1]); D.alignSelection('mat'); D.MSG_LOG.length = 0; D.alignSelection('mat'); assert.ok(!said(), 'already there');
  start([IN, OUT], [0]); D.alignSelection('mat'); assert.ok(!said(), 'the inner one moved by itself');
  start([IN, OUT], [1, 0]); D.alignSelection('center'); assert.ok(!said(), 'lined up on the one inside it');
});
test('a shape only in the box round an outline, not inside it, is not counted', () => {
  const ell = { t: 'poly', closed: true, layer: 'L1', pts: [[100, 100], [500, 100], [500, 160], [160, 160], [160, 400], [100, 400]] };
  start([{ t: 'circle', layer: 'L1', cx: 350, cy: 300, r: 20 }, ell], [1]);
  D.alignSelection('mat'); assert.ok(!said());
});
test('hidden, locked and construction shapes are not counted', () => {
  for (const f of [(d) => { d.layers.push({ id: 'L2', name: 'x', visible: false, locked: false }); d.ents[0].layer = 'L2'; },
                   (d) => { d.layers.push({ id: 'L2', name: 'x', visible: true, locked: true }); d.ents[0].layer = 'L2'; },
                   (d) => { d.ents[0].con = true; }]) { start([IN, OUT], [1]); f(D.DOC); D.alignSelection('mat'); assert.ok(!said()); }
});
test('one that is kept lined up and followed is not counted', () => {
  start([IN, OUT], [1]);
  D.keepAdd('center', D.entId(D.DOC.ents[0]), D.entId(D.DOC.ents[1])); D.keepsRun();
  D.alignSelection('mat'); assert.ok(!said());
});
test('the Selection box: moved, and resized, with the inner one brought along in proportion', () => {
  let hold;
  const real = D.leftAfter;
  D.leftAfter = (w) => (hold = real(w));
  start([IN, OUT], [1]);
  D.selBoxDo('x', 150, { anchor: 'bl', lock: true });
  assert.ok(said()); assert.ok(hold.bring()); assert.deepEqual(box(0), [250, 150, 350, 250]);
  for (const [anchor, lock, want] of [['bl', true, [300, 200, 500, 400]], ['tr', true, [-100, -100, 100, 100]], ['c', false, [200, 150, 300, 250].map((v, k) => (k % 2 ? 250 + (v - 250) * 2 : v))]]) {
    start([IN, OUT], [1]);
    D.selBoxDo('h', 600, { anchor, lock });
    assert.ok(said()); assert.ok(hold.bring());
    assert.deepEqual(box(0), want, anchor + ' ' + lock);
  }
  start([IN, OUT], [1]);
  D.selBoxDo('r', 30, { anchor: 'c', lock: true }); assert.ok(!said(), 'turning it says nothing');
  start([IN, OUT], [1]); assert.equal(real(D.leftBefore()), null, 'nothing changed: nothing said');
  start([{ t: 'circle', layer: 'L1', cx: 250, cy: 200, r: 30 }, Object.assign({}, OUT, { pts: OUT.pts.map(([x, y]) => [x / 3, y / 7]) })], [1]);
  Object.assign(D.DOC.ents[0], { cx: 90, cy: 35, r: 7 });
  D.selBoxDo('w', 733.7, { anchor: 'bl', lock: true }); hold.bring();
  assert.equal(D.DOC.ents[0].t, 'circle', 'a circle resized evenly stays a circle');
  D.leftAfter = real;
});
test('the button does nothing once the shapes have changed', () => {
  start([IN, OUT], [1]);
  const r = D.alignSelection('mat');
  D.moveEntity(D.DOC.ents[0], 1, 0);
  assert.equal(r.left.bring(), false); assert.deepEqual(box(0), [201, 150, 301, 250]);
  start([IN, OUT], [1]);
  const s = D.alignSelection('mat');
  D.moveEntity(D.DOC.ents[1], 1, 0);
  assert.equal(s.left.bring(), false); assert.deepEqual(box(0), [200, 150, 300, 250]);
});
test('an SVG is never taken for a picture to trace, whatever type it is given; pictures still are', () => {
  const src = fs.readFileSync(new URL('../src/js/wiring.js', import.meta.url), 'utf8');
  const cond = /function importFile\(f\)\{\s*if \((.*)\)\{ traceOpen\(f\); return; \}/.exec(src)[1];
  const pic = new Function('f', 'return ' + cond);
  assert.ok(!pic({ name: 'Q.svg', type: 'image/svg+xml' })); assert.ok(!pic({ name: 'Q.SVG', type: '' })); assert.ok(!pic({ name: 'Q', type: 'image/svg+xml' }));
  for (const f of [{ name: 'a.png', type: 'image/png' }, { name: 'a.jpg', type: '' }, { name: 'a', type: 'image/webp' }]) assert.ok(pic(f), f.name);
});
