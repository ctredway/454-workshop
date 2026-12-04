// File > New from template (template-start.js): any saved drawing opened as the start of a new one, untitled,
// with the template's file never written. Clint, 2026-12-04 (templates are files he chooses). On Design's real sources:
//   node --test 'apps/design/test/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadDesign } from './harness.mjs';

const plain = (v) => JSON.parse(JSON.stringify(v));
const later = (ms = 40) => new Promise((r) => setTimeout(r, ms));
function fresh() {
  const D = loadDesign({ start: false });
  D.addEventListener = () => {};
  D.wire();
  D.run = (code) => vm.runInContext(code, D);
  D.toasts = [];
  const real = D.toast;
  D.toast = (k, t, b) => { D.toasts.push(k + ' | ' + t + ' | ' + b); return real(k, t, b); };
  return D;
}
// the desktop app's files: a template picked in its window, and where Save and Save As went
function desktop(D, template) {
  const calls = [];
  D.desktop454 = { files: {
    open: async (kind) => { calls.push('open ' + kind); return template ? [{ path: 'C:/Templates/' + template.name, name: template.name, data: new TextEncoder().encode(template.text) }] : []; },
    save: async (p) => { calls.push('save ' + p); return { ok: true, path: p, name: p.split('/').pop() }; },
    saveAs: async (text, suggested) => { calls.push('saveAs ' + suggested); return { path: 'C:/Jobs/new sign.454.json', name: 'new sign.454.json' }; },
  } };
  return calls;
}
// a template: a sign blank, 24 × 12 in, 3/4 thick, Z zero on the spoilboard, a border, an outside profile
function blank(D) {
  D.run(`DOC.stock = {w: 609.6, h: 304.8, t: 19.05, origin: 'center', zero: 'bottom', units: 'in'};
    DOC.layers = [{id: 'L1', name: 'Cut out', visible: true, locked: false}]; DOC.activeLayer = 'L1';
    pushUndo('Rectangle'); DOC.ents = [{t: 'rect', x: -280, y: -130, w: 560, h: 260, layer: 'L1'}]; DOC.name = 'Sign blank'; persist();
    DOC.params = [{name: 'border', expr: '20'}]; DOC.toolpaths = []; 1`);
  const d = JSON.parse(D.run('histAttach(docForStorage(true))'));
  assert.ok(d.history, 'saved with its history, as Save saves it');
  return d;
}

test('desktop: the template opens as a new, untitled drawing with its material and shapes, and Save asks where', async () => {
  const D = fresh();
  const tpl = blank(D);
  D.run(`DOC.ents = [{t: 'circle', cx: 5, cy: 5, r: 3, layer: 'L1'}]; DOC.stock = {w: 100, h: 100, t: 6, origin: 'fl', zero: 'top', units: 'mm'}; delete DOC.name; persist(); markSaved('bench.454.json'); lsSet(PATH_KEY, 'C:/Jobs/bench.454.json'); 1`);
  const calls = desktop(D, { name: 'Sign blank.454.json', text: JSON.stringify(tpl) });
  D.run("OPEN_PATH = 'C:/Templates/Sign blank.454.json'; 1");      // left over from an Open that didn't open a drawing
  assert.equal(D.menuDo('newFromTemplate'), true);
  await later();
  assert.deepEqual(calls, ['open template'], 'its own file window');
  const st = plain(D.DOC.stock);
  assert.deepEqual([st.w, st.h, st.t, st.origin, st.zero, st.units], [609.6, 304.8, 19.05, 'center', 'bottom', 'in']);
  assert.equal(D.DOC.ents.length, 1); assert.equal(D.DOC.ents[0].w, 560);
  assert.deepEqual(plain(D.DOC.params), [{ name: 'border', expr: '20' }], 'its parameters too');
  assert.equal(D.DOC.name, undefined, 'not named after the template');
  assert.equal(D.run('lsGet(NAME_KEY)'), null, 'untitled');
  assert.equal(D.run('lsGet(PATH_KEY)'), null, 'no file to go back to');
  assert.equal(D.document.getElementById('docName').textContent, 'Untitled drawing');
  assert.equal(D.drawingUnsaved(), false, 'nothing changed yet');
  assert.ok(!D.document.getElementById('jobModal').hidden, 'Job setup opens, as for a new drawing');
  assert.ok(D.toasts.some((t) => /^ok \| New drawing from “Sign blank” \| The template’s file isn’t changed/.test(t)), D.toasts.join('\n'));
  assert.equal(D.run('UNDO.length'), 0, 'a fresh history, as Open starts: the template’s own steps don’t come with it');
  D.document.getElementById('jobDone').click();
  D.run('DOC.ents[0].w = 500; persist(); 1');
  assert.equal(D.drawingUnsaved(), true);
  D.menuDo('save'); await later();
  assert.deepEqual(calls.slice(1), ['saveAs design.454.json'], 'Save asks where: never the template');
  assert.equal(D.run('lsGet(NAME_KEY)'), 'new sign.454.json');
  D.menuDo('save'); await later();
  assert.deepEqual(calls.slice(2), ['save C:/Jobs/new sign.454.json'], 'then Save goes to the new file');
});

test('a file that isn’t a drawing is said, and the drawing open is left as it is', async () => {
  const D = fresh();
  D.run(`DOC.ents = [{t: 'circle', cx: 5, cy: 5, r: 3, layer: 'L1'}]; persist(); 1`);
  for (const text of ['{"kind": "454-toolpath-template", "toolpaths": []}', 'not json at all', '{"stock": {"w": 100, "h": 100}, "ents": "broken"}']) {
    D.toasts.length = 0;
    desktop(D, { name: 'something.json', text });
    D.menuDo('newFromTemplate'); await later();
    assert.equal(D.DOC.ents[0].t, 'circle', 'unchanged');
    assert.ok(D.toasts.some((t) => /^err \| Not a 454 Design drawing \| something\.json isn’t a drawing saved from 454 Design/.test(t)), D.toasts.join('\n'));
  }
});

test('Cancel in the file window changes nothing', async () => {
  const D = fresh();
  D.run(`DOC.ents = [{t: 'circle', cx: 5, cy: 5, r: 3, layer: 'L1'}]; persist(); 1`);
  const calls = desktop(D, null);
  D.menuDo('newFromTemplate'); await later();
  assert.deepEqual(calls, ['open template']);
  assert.equal(D.DOC.ents[0].t, 'circle');
  assert.ok(D.document.getElementById('jobModal').hidden);
});

test('in a browser: the file window asks for one drawing, with a folder of its own', async () => {
  const D = fresh();
  const tpl = blank(D);
  D.run(`DOC.ents = []; 1`);
  let asked = null;
  D.showOpenFilePicker = async (o) => { asked = o; return [{ getFile: async () => ({ name: 'Sign blank.454.json', text: async () => JSON.stringify(tpl) }) }]; };
  D.newFromTemplate(); await later();
  assert.equal(asked.id, 'design-template');
  assert.equal(asked.multiple, false);
  assert.deepEqual(plain(asked.types[0].accept), { 'application/json': ['.json'] });
  assert.equal(D.DOC.ents[0].w, 560);
  assert.equal(D.run('lsGet(NAME_KEY)'), null);
});

test('an unsaved drawing open is put aside, for Recover, as Open does', async () => {
  const D = fresh();
  const tpl = blank(D);
  D.run(`DOC.ents = [{t: 'circle', cx: 5, cy: 5, r: 3, layer: 'L1'}]; persist(); 1`);
  assert.equal(D.drawingUnsaved(), true);
  desktop(D, { name: 'Sign blank.454.json', text: JSON.stringify(tpl) });
  D.menuDo('newFromTemplate'); await later();
  assert.equal(D.run('asideRead().doc.ents[0].t'), 'circle');
});
