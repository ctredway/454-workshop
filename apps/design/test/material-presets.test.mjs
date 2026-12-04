// Saved materials in Job setup (material-presets.js): a board's size, thickness, XY zero and Z zero kept on this
// computer and picked for any drawing. Clint, 2026-12-04. On Design's real sources:
//   node --test 'apps/design/test/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadDesign } from './harness.mjs';

const D = loadDesign({ cam: true });
D.run = (code) => vm.runInContext(code, D);
const el = (id) => D.document.getElementById(id);
const set = (id, v, ev) => { el(id).value = String(v); el(id).dispatchEvent(new D.Event(ev || 'input', { bubbles: true })); };
const tick = (id, on) => { if (el(id).checked !== on) el(id).click(); };
const later = (ms = 60) => new Promise((r) => setTimeout(r, ms));
const asking = () => !el('dlgModal').hidden;
const plain = (v) => JSON.parse(JSON.stringify(v));
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-6, `${msg}: ${a} vs ${b}`);
const deepest = (tp) => -Math.min(...tp.moves.filter((m) => m.g === 1 && m.z !== undefined).map((m) => m.z));
const IN = 25.4;
const key = (id, k) => { const e = new D.Event('keydown', { bubbles: true }); Object.defineProperty(e, 'key', { value: k }); el(id).dispatchEvent(e); };
const options = () => Array.from(el('stkMat').querySelectorAll('option')).map((o) => o.textContent);

function drawing(o = {}) {
  if (asking()) el('dlgCancel').click();
  D.DOC.stock = { w: 200, h: 120, t: 12, origin: 'fl', zero: 'top', units: o.units || 'in' };
  D.DOC.layers = [{ id: 'L1', name: 'Layer 1', visible: true, locked: false }]; D.DOC.activeLayer = 'L1';
  D.DOC.ents = [{ t: 'rect', x: 20, y: 20, w: 60, h: 40, layer: 'L1' }]; D.DOC.toolpaths = []; D.DOC.name = 'Test';
  D.run(`UICFG.stockUnits = '${o.units || 'in'}'; UICFG.materials = ${JSON.stringify(o.saved || [])}; 1`);
  D.syncStockUI(); D.matNameHide();
}
function throughProfile() {
  D.SEL = [0]; D.cutOpen(null); set('cutType', 'outside', 'change'); D.CUT.toolChosen = true; set('cutDia', 3.175);
  tick('cutThrough', true); set('cutStep', 3);
  D.CUT.toolChosen = true; D.cutApply();
  return D.tpList().at(-1);
}
const SLAB = { name: 'Walnut slab', w: 48 * IN, h: 46 * IN, t: 1 * IN, origin: 'center', zero: 'bottom' };

test('Save as: named by its size to start with, kept in mm, and still there after a restart', async () => {
  drawing();
  D.DOC.stock = Object.assign(D.DOC.stock, { w: 48 * IN, h: 46 * IN, t: 0.75 * IN, origin: 'bl', zero: 'top' }); D.syncStockUI();
  assert.equal(options().join('|'), 'None saved yet');
  assert.ok(el('stkMat').disabled, 'nothing to pick');
  el('stkMatSave').click();
  assert.ok(!el('stkMatNameRow').hidden, 'asks for a name');
  assert.equal(el('stkMatName').value, '48 × 46 × 3/4 in');
  el('stkMatOk').click(); await later();
  assert.ok(el('stkMatNameRow').hidden, 'the name row goes away');
  assert.deepEqual(plain(D.UICFG.materials), [{ name: '48 × 46 × 3/4 in', w: 48 * IN, h: 46 * IN, t: 0.75 * IN, origin: 'bl', zero: 'top' }]);
  assert.equal(el('stkMat').value, '0', 'and shown as the material now');
  assert.match(el('stkMatSay').textContent, /48 × 46 × 3\/4 in, XY zero at the back-left corner, Z zero on top of the material/);
  D.run('UICFG.materials = []; uiCfgLoad(); 1');
  assert.equal(D.UICFG.materials.length, 1, 'read back from this computer’s settings');
  assert.equal(D.UICFG.materials[0].name, '48 × 46 × 3/4 in');
});

test('picking one fills in Job setup, parts stay on the material, through cuts follow the thickness, and one Undo takes it all back', async () => {
  drawing({ saved: [SLAB] });
  const tp = throughProfile();
  assert.ok(deepest(tp) > 12 && deepest(tp) < 12.5, 'a through cut in the drawing’s 12 mm before: ' + deepest(tp));
  const top = (t) => Math.max(...t.moves.filter((m) => m.g === 1 && m.z !== undefined).map((m) => m.z));   // highest cutting move
  const was = { deep: deepest(tp), top: top(tp) };
  const before = { stock: plain(D.DOC.stock), ent: plain(D.DOC.ents[0]) };
  const onMat = (e) => [e.x - D.stockRect().x0, e.y - D.stockRect().y0];
  const placeBefore = onMat(D.DOC.ents[0]);
  set('stkMat', '0', 'change'); await later(400);
  const st = D.DOC.stock;
  near(st.w, 48 * IN, 'width'); near(st.h, 46 * IN, 'height'); near(st.t, 25.4, 'thickness');
  assert.equal(st.origin, 'center'); assert.equal(st.zero, 'bottom');
  assert.equal(st.units, 'in', 'units are the drawing’s own');
  assert.deepEqual(onMat(D.DOC.ents[0]), placeBefore, 'the part is where it was on the material (from its front-left corner)');
  assert.equal(el('stkW').value, '48'); assert.equal(el('stkH').value, '46'); assert.equal(el('stkT').value, '1');
  assert.equal(el('stkZ').value, 'bottom');
  assert.equal(el('stkMat').value, '0', 'shown as the material now');
  const t2 = D.tpList()[0];
  near(deepest(t2), was.deep - 12, 'Z zero on the spoilboard now: the through cut ends just under zero');
  assert.ok(was.top <= 1e-6 && top(t2) > 20 && top(t2) <= 25.4 + 1e-6, `worked out again, cutting from the top of the 1 in board: highest cut ${was.top}, now ${top(t2)}`);
  D.doUndo(); await later(300);
  assert.deepEqual(plain(D.DOC.stock), before.stock, 'one Undo: the material as it was');
  assert.deepEqual(plain(D.DOC.ents[0]), before.ent, 'and the part');
  assert.equal(D.tpList().length, 1, 'only the material was taken back: the toolpath made before it is still there');
  assert.equal(el('stkMat').value, '', 'no saved material matches now');
  D.doRedo(); await later(300);
  near(D.DOC.stock.w, 48 * IN, 'Redo puts the slab back'); assert.equal(el('stkMat').value, '0');
  D.doUndo(); await later(300);
  assert.equal(el('stkT').value, D.run('fmtStockLen(12, "in")'));
});

test('one saved without a thickness leaves the thickness alone', async () => {
  drawing({ saved: [{ name: 'Ply offcut', w: 300, h: 200, t: 0, origin: 'fl', zero: 'top' }] });
  set('stkMat', '0', 'change'); await later(200);
  near(D.DOC.stock.w, 300, 'width'); near(D.DOC.stock.t, 12, 'thickness kept');
  assert.equal(el('stkMat').value, '0', 'it matches, whatever the thickness');
  assert.match(el('stkMatSay').textContent, /in \(no thickness saved\), XY zero at the front-left corner, Z zero on top of the material/);
});

test('typing the same values in Job setup shows the saved material; changing one shows none', () => {
  drawing({ saved: [{ name: 'Half ply', w: 24 * IN, h: 24 * IN, t: 0.5 * IN, origin: 'fl', zero: 'top' }] });
  assert.equal(el('stkMat').value, '');
  assert.ok(el('stkMatForget').disabled, 'nothing picked to forget');
  set('stkW', '24', 'change'); set('stkH', '24', 'change');
  assert.equal(el('stkMat').value, '', 'not yet: the thickness differs');
  D.DOC.stock.t = 12.7; D.syncStockUI();
  assert.equal(el('stkMat').value, '0', 'all the same now');
  assert.ok(!el('stkMatForget').disabled);
  set('stkZ', 'bottom', 'change'); D.syncStockUI();
  assert.equal(el('stkMat').value, '', 'Z zero differs');
});

test('the same name again asks before replacing; Keep the old one keeps it', async () => {
  drawing({ saved: [SLAB] });
  el('stkMatSave').click(); set('stkMatName', 'walnut SLAB ');
  el('stkMatOk').click(); await later();
  assert.ok(asking());
  assert.equal(el('dlgTitle').textContent, 'Replace “Walnut slab”?');
  el('dlgCancel').click(); await later();
  assert.deepEqual(plain(D.UICFG.materials), [SLAB], 'kept');
  el('stkMatOk').click(); await later();
  el('dlgOk').click(); await later();
  assert.equal(D.UICFG.materials.length, 1, 'replaced, not added');
  near(D.UICFG.materials[0].w, 200, 'with what Job setup has');
});

test('a name is needed; Escape and Cancel put the name row away', async () => {
  drawing();
  el('stkMatSave').click(); set('stkMatName', '   ');
  el('stkMatOk').click(); await later();
  assert.equal(D.UICFG.materials.length, 0, 'nothing saved without a name');
  el('stkMatCancel').click(); assert.ok(el('stkMatNameRow').hidden);
  el('stkMatSave').click();
  key('stkMatName', 'Escape');
  assert.ok(el('stkMatNameRow').hidden);
  el('stkMatSave').click(); set('stkMatName', 'Pine');
  key('stkMatName', 'Enter'); await later();
  assert.deepEqual(plain(D.UICFG.materials.map((m) => m.name)), ['Pine'], 'Enter saves');
});

test('Forget asks, then takes it off the list; drawings keep their material', async () => {
  drawing({ saved: [SLAB, { name: 'Pine', w: 200, h: 120, t: 12, origin: 'fl', zero: 'top' }] });
  assert.equal(el('stkMat').value, '1', 'Pine is the material now');
  el('stkMatForget').click(); await later();
  assert.equal(el('dlgTitle').textContent, 'Forget “Pine”?');
  el('dlgCancel').click(); await later();
  assert.equal(D.UICFG.materials.length, 2);
  el('stkMatForget').click(); await later(); el('dlgOk').click(); await later();
  assert.deepEqual(plain(D.UICFG.materials.map((m) => m.name)), ['Walnut slab']);
  near(D.DOC.stock.w, 200, 'the drawing’s material is untouched');
  assert.equal(el('stkMat').value, '');
});

test('damaged saved entries are left out when settings are read', () => {
  D.localStorage.setItem('d454DesignUI', JSON.stringify({ colors: plain(D.UICFG.colors), materials: [
    SLAB, null, { name: '', w: 1, h: 1 }, { name: 'No size', w: 0, h: 5 }, { name: 'Odd', w: 100, h: 50, t: -3, origin: 'nowhere', zero: 'x' }] }));
  D.run('uiCfgLoad(); 1');
  assert.deepEqual(plain(D.UICFG.materials), [SLAB, { name: 'Odd', w: 100, h: 50, t: 0, origin: 'fl', zero: 'top' }]);
});
