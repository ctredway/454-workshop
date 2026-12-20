// What an AI may read of the open drawing (src/js/ai-read.js): its answers are what Design shows, and reading changes
// nothing at all: not the drawing, its toolpaths, the undo list, what's picked, or whether it's saved.
//   node --test 'apps/design/test/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadDesign } from './harness.mjs';

const D = loadDesign({ cam: true });
const plain = (v) => JSON.parse(JSON.stringify(v));
const READS = ['job', 'shapes', 'toolpaths', 'warnings'];
const set = (id, v, ev) => { const el = D.document.getElementById(id); el.value = String(v); el.dispatchEvent(new D.Event(ev || 'input', { bubbles: true })); };
const tick = (id, on) => { const el = D.document.getElementById(id); if (el.checked !== on) el.click(); };

function drawing(ents, stock = {}) {
  D.DOC.stock = Object.assign({ w: 200, h: 120, t: 12, zero: 'top', origin: 'corner' }, stock);
  D.DOC.layers = [{ id: 'L1', name: 'Cut', visible: true, locked: false }]; D.DOC.activeLayer = 'L1';
  delete D.DOC.sheets; delete D.DOC.activeSheet; D.DOC.params = [];
  D.DOC.ents = ents.map((e) => Object.assign({ layer: 'L1' }, e)); D.DOC.toolpaths = [];
}
function cut(sel, type, o = {}) {
  D.SEL = sel; D.cutOpen(null); set('cutType', type, 'change'); D.CUT.toolChosen = true; set('cutDia', o.dia || 6.35);
  if (o.through) tick('cutThrough', true); else set('cutDepth', o.depth || 3);
  set('cutStep', o.step || 4); tick('cutTabsOn', !!o.tabs);
  if (o.tabs) { set('cutTabs', o.tabs); D.document.getElementById('cutTabSpread').click(); }
  D.CUT.toolChosen = true; D.cutApply();
  return D.tpList().at(-1);
}
const PART = { t: 'rect', x: 20, y: 20, w: 100, h: 50 }, HOLE = { t: 'circle', cx: 50, cy: 45, r: 8 };
const said = (w) => w.warnings.map((x) => x.about + ': ' + x.warning).join('\n');

test('the job, shapes and toolpaths are what Design shows', () => {
  drawing([PART, HOLE, { t: 'line', x1: 0, y1: 0, x2: 10, y2: 0, con: true }]);
  cut([1], 'pocket', { depth: 5, step: 2 }); cut([0], 'outside', { through: true, step: 4, tabs: 4 });
  const job = D.aiRead('job'), sh = D.aiRead('shapes'), tps = D.aiRead('toolpaths').toolpaths;
  assert.equal(job.units, 'mm');
  assert.deepEqual(plain(job.material), { width: 200, height: 120, thickness: 12 });
  assert.match(job.zZero, /top/);
  assert.deepEqual(plain(job.counts), { shapes: 3, toolpaths: 2 });
  const [r, c, l] = sh.shapes;
  assert.deepEqual([r.kind, r.left, r.bottom, r.width, r.height, r.layer], ['rectangle', 20, 20, 100, 50, 'Cut']);
  assert.deepEqual([c.kind, c.diameter, c.left], ['circle', 16, 42]);
  assert.deepEqual([l.open, l.construction], [true, true]);
  assert.deepEqual(plain(r.cutBy), [tps[1].name]); assert.deepEqual(plain(c.cutBy), [tps[0].name]);
  const [p, o] = tps;
  assert.deepEqual([p.kind, p.depth, p.perPass, p.passes, p.throughTheMaterial, p.tabs], ['Pocket', 5, 2, 3, false, undefined]);
  assert.deepEqual([o.kind, o.throughTheMaterial, o.depth, o.passes, o.tabs.count, o.bit.diameter], ['Profile, outside', true, 12.2, 4, 4, 6.35]);
  assert.deepEqual(plain(p.asDesignDescribesIt), plain(D.tpRows(D.tpList()[0]).map((x) => x[0] + ': ' + x[1])), 'the card’s own words');
  assert.equal(o.roughTime, D.fmtDur(D.tpTimeSec(D.tpList()[1])));
});

test('in an inch drawing, the answers are in inches', () => {
  drawing([{ t: 'rect', x: 25.4, y: 50.8, w: 76.2, h: 12.7 }], { w: 254, h: 127, t: 19.05 });
  const was = D.dispIn; D.dispIn = () => true;
  try {
    assert.equal(D.aiRead('job').units, 'in');
    assert.deepEqual(plain(D.aiRead('job').material), { width: 10, height: 5, thickness: 0.75 });
    const r = D.aiRead('shapes').shapes[0];
    assert.deepEqual([r.left, r.bottom, r.width, r.height], [1, 2, 3, 0.5]);
  } finally { D.dispIn = was; }
});

test('the warnings: too deep, open, off the material, not cut, unticked, no thickness; and none on a good job', () => {
  drawing([PART, HOLE]); cut([1], 'inside', { through: true }); cut([0], 'outside', { through: true, tabs: 4 });
  assert.equal(said(D.aiRead('warnings')), '', 'a good job');
  assert.match(D.aiRead('warnings').notChecked, /doesn’t mean it is safe/);

  drawing([PART]); cut([0], 'outside', { depth: 15, tabs: 4 });
  assert.match(said(D.aiRead('warnings')), /goes 15\.00 mm deep: through the 12\.00 mm material and 3\.00 mm into the spoilboard/);

  drawing([PART, HOLE, { t: 'poly', pts: [[10, 90], [40, 90], [40, 110]], closed: false }, { t: 'rect', x: 190, y: 90, w: 30, h: 10 }]);
  cut([0], 'outside', { through: true, tabs: 4 }); D.tpList()[0].exclude = true;
  const w = said(D.aiRead('warnings'));
  assert.match(w, /1 shape is open/); assert.match(w, /1 shape is partly or wholly off the material/);
  assert.match(w, /2 shapes aren’t cut by any toolpath/); assert.match(w, /Unticked/);

  drawing([PART], { t: 0 });
  assert.match(said(D.aiRead('warnings')), /thickness isn’t set/);
  assert.equal(D.aiRead('job').material.thickness, null);
});

// everything Design holds that reading might touch
const state = () => JSON.stringify([D.DOC, D.UNDO, D.REDO, D.SEL, D.CUTSEL, D.TP_PICKED, D.HIST_MADE, D.HIST_IDS_NEXT, D.TP_DONE_KEYS, D.drawingUnsaved(), D.UICFG,
  D.document.body.innerHTML]);
test('reading changes nothing, even with a toolpath out of date, a shape with no id, and several sheets', () => {
  const cases = {
    'a good job': () => { drawing([PART, HOLE]); cut([1], 'pocket'); cut([0], 'outside', { through: true, tabs: 4 }); },
    'a toolpath out of date': () => { drawing([PART]); cut([0], 'outside', { through: true, tabs: 2 }); D.DOC.ents[0].w = 80; D.DOC.stock.t = 18; },
    'a shape with no id': () => { drawing([PART, HOLE]); cut([0], 'outside', { depth: 20 }); delete D.DOC.ents[1]._id; },
    'sheets': () => { drawing([PART, HOLE]); cut([0], 'outside'); D.DOC.sheets = [{ id: 'S1', name: 'One' }, { id: 'S2', name: 'Two' }]; D.DOC.activeSheet = 'S1'; D.DOC.ents[0].sheet = 'S1'; D.DOC.ents[1].sheet = 'S2'; },
    'no toolpaths or parameters yet': () => { drawing([PART]); delete D.DOC.toolpaths; delete D.DOC.params; },
  };
  for (const [name, make] of Object.entries(cases)) {
    make();
    const doc = D.DOC, before = state(), last = D.tpGenerate.last;
    for (const r of READS) {
      const a = D.aiRead(r);
      assert.equal(a.error, undefined, name + ', ' + r);
      assert.equal(state(), before, name + ': ' + r + ' changed something');
    }
    assert.equal(D.DOC, doc, name + ': the same drawing'); assert.equal(D.tpGenerate.last, last, name + ': no toolpath worked out');
  }
});
test('a toolpath that’s out of date is said to be, not described as it was', () => {
  drawing([PART]); cut([0], 'outside', { through: true, tabs: 2 }); D.DOC.ents[0].w = 80;
  const t = D.aiRead('toolpaths').toolpaths[0];
  assert.deepEqual([t.needsRecalculating, t.roughTime, t.asDesignDescribesIt], [true, undefined, undefined]);
  assert.match(said(D.aiRead('warnings')), /changed since it was worked out/);
});
test('a long list of shapes is cut short and says so; anything else asked for is refused', () => {
  drawing(Array.from({ length: 350 }, (_, i) => ({ t: 'circle', cx: 5 + (i % 20) * 9, cy: 5 + Math.floor(i / 20) * 6, r: 2 })));
  const s = D.aiRead('shapes');
  assert.deepEqual([s.total, s.listed, s.shapes.length], [350, 300, 300]);
  for (const bad of ['', 'picture', 'constructor', '__proto__', 'toString', undefined]) assert.match(D.aiRead(bad).error, /no request/);
});
test('a problem while reading still puts the drawing back', () => {
  drawing([PART]); const doc = D.DOC, was = D.machineSize;
  D.machineSize = () => { throw new Error('oops'); };
  try { assert.match(D.aiRead('job').error, /oops/); assert.equal(D.DOC, doc); } finally { D.machineSize = was; }
});
