// Tabs and start points stay with their shapes (tab-follow.js): where a tab is on its outline is kept, so however the
// shape is changed its tabs are in the same places on it. They used to be points on the sheet: a shape moved well away
// had all its tabs at one corner (found 2026-12-01). The G-code's own tabs are read here, not just the stored points.
// On Design's real sources:
//   node --test 'apps/design/test/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadDesign } from './harness.mjs';

const D = loadDesign({ cam: true });
const plain = (v) => JSON.parse(JSON.stringify(v));
const DIA = 6.35, R = DIA / 2, TOP = -10.5;                     // 12 mm thick, 1.5 mm tabs: their tops at Z -10.5
const L = (x, y) => [[x, y], [x + 90, y], [x + 90, y + 40], [x + 40, y + 40], [x + 40, y + 120], [x, y + 120]];
const SHAPES = {
  rect: { t: 'rect', x: 50, y: 50, w: 300, h: 200 },
  circle: { t: 'circle', cx: 150, cy: 150, r: 60 },
  poly: { t: 'poly', closed: true, pts: L(60, 60) },
  path: { t: 'path', closed: true, pts: [[50, 50, 0], [200, 50, 0.4], [200, 150, 0], [50, 150, 0.4]] },
  group: { t: 'group', ents: [{ t: 'poly', closed: true, pts: L(60, 60) }] },
};
function make(shape) {
  D.DOC.stock = Object.assign({}, D.DOC.stock, { w: 1200, h: 1200, t: 12, zero: 'top', origin: 'corner' });
  D.DOC.layers = [{ id: 'L1', name: 'Layer 1', visible: true, locked: false }]; D.DOC.activeLayer = 'L1';
  D.DOC.ents = [Object.assign({ layer: 'L1' }, plain(shape))]; D.SEL = [];
  const id = D.entId(D.DOC.ents[0]);
  const tp = { id: 't1', name: 'Part', type: 'profile', side: 'outside', ents: [id], through: true, over: 0.2, dia: DIA, depth: 0,
    step: 13, feed: 1000, plunge: 300, tabsOn: true, tabCount: 4, tabLen: 4, tabThk: 1.5, tabStyle: 'flat', startPts: {}, exprs: {}, rampOff: true, safeZ: 6, climb: true, toolChosen: true };
  D.DOC.toolpaths = [tp];
  D.tpGenerate(tp);
  return { tp, id, e: () => D.DOC.ents[0] };
}
// the middle of each tab, as the G-code's moves leave it: the runs at the tabs' top height
function tabsCut(tp) {
  let x = 0, y = 0, z = 6, run = null; const out = [];
  for (const m of plain(tp.moves)) {
    const a = [x, y, z]; x = m.x ?? x; y = m.y ?? y; z = m.z ?? z;
    const on = Math.abs(z - TOP) < 1e-6 && Math.abs(a[2] - TOP) < 1e-6 && m.g !== 0;
    if (on) { if (!run) out.push(run = [a]); run.push([x, y, z]); } else run = null;
  }
  return out.map((pts) => {                                       // the point half way along the run
    const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
    let d = seg.reduce((s, v) => s + v, 0) / 2;
    for (let i = 0; i < seg.length; i++) {
      if (d <= seg[i]) { const f = d / seg[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; }
      d -= seg[i];
    }
    return pts[0];
  });
}
// every one of `want` has its own tab within `tol`
function same(got, want, tol, what) {
  assert.equal(got.length, want.length, what + ': how many tabs are cut');
  const left = got.slice();
  for (const w of want) {
    const k = left.findIndex((g) => Math.hypot(g[0] - w[0], g[1] - w[1]) <= tol);
    assert.ok(k >= 0, what + ': no tab cut at ' + w.map((v) => v.toFixed(2)) + '; they are at ' + JSON.stringify(left.map((g) => g.map((v) => +v.toFixed(2)))));
    left.splice(k, 1);
  }
}
const rot = (a, cx, cy) => ([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)];

for (const kind of Object.keys(SHAPES)) {
  test(kind + ': moved, near or far, its tabs are cut in the same places on it', () => {
    for (const [dx, dy] of [[0, -25.4], [60, 0], [400, 0], [400, 300], [-30, 700]]) {
      const { tp, e } = make(SHAPES[kind]), before = tabsCut(tp);
      assert.equal(before.length, 4);
      D.moveEntity(e(), dx, dy); D.tpGenerate(tp);
      same(tabsCut(tp), before.map(([x, y]) => [x + dx, y + dy]), 0.02, kind + ' moved ' + [dx, dy]);
      assert.equal(tp.warning, null);
    }
  });
}
for (const kind of ['poly', 'path', 'group']) {
  test(kind + ': rotated and mirrored, its tabs go with it', () => {
    let s = make(SHAPES[kind]), before = tabsCut(s.tp);
    D.rotateEnt(s.e(), 400, 300, 2); D.tpGenerate(s.tp);
    same(tabsCut(s.tp), before.map(rot(2, 400, 300)), 0.02, kind + ' rotated');
    s = make(SHAPES[kind]); before = tabsCut(s.tp);
    D.mirrorEnt(s.e(), 500, 0, 0, 1); D.tpGenerate(s.tp);
    same(tabsCut(s.tp), before.map(([x, y]) => [1000 - x, y]), 0.05, kind + ' mirrored');
  });
}
test('rectangles and circles: turned and mirrored, any way and in any order, their tabs go with them', () => {
  const mir = (px, py, a) => ([x, y]) => { const u = [Math.cos(a), Math.sin(a)], d = (x - px) * u[0] + (y - py) * u[1]; return [2 * (px + d * u[0]) - x, 2 * (py + d * u[1]) - y]; };
  const steps = {
    q: [(e) => D.rotateEnt(e, 600, 500, Math.PI / 2), rot(Math.PI / 2, 600, 500)], Q: [(e) => D.rotateEnt(e, 200, 300, -Math.PI / 2), rot(-Math.PI / 2, 200, 300)],
    h: [(e) => D.rotateEnt(e, 200, 150, Math.PI), rot(Math.PI, 200, 150)], a: [(e) => D.rotateEnt(e, 100, 100, 0.5), rot(0.5, 100, 100)],
    v: [(e) => D.mirrorEnt(e, 500, 0, 0, 1), mir(500, 0, Math.PI / 2)], H: [(e) => D.mirrorEnt(e, 0, 300, 1, 0), mir(0, 300, 0)],
    d: [(e) => D.mirrorEnt(e, 100, 0, Math.cos(0.7), Math.sin(0.7)), mir(100, 0, 0.7)], m: [(e) => D.moveEntity(e, 300, -40), ([x, y]) => [x + 300, y - 40]],
  };
  for (const shape of [SHAPES.rect, SHAPES.circle, { t: 'group', ents: [SHAPES.rect] }, { t: 'group', ents: [SHAPES.circle] }])
    for (const seq of ['q', 'Q', 'h', 'v', 'H', 'qv', 'vq', 'qHm', 'vmQh', 'a', 'qa', 'vqa', 'd', 'qd', 'Hqd', 'qqqq']) {
      const { tp, e, id } = make(shape), o = plain(D.tpTabsNow(tp))[id];
      tp.tabPts = { [id]: shape.t === 'circle' || (shape.ents && shape.ents[0].t === 'circle') ? [[150 + 60 * Math.cos(0.3), 150 + 60 * Math.sin(0.3)], [150 + 60 * Math.cos(2), 150 + 60 * Math.sin(2)]] : [[90, 50], [350, 90], [300, 250]] };   // lopsided
      D.tpGenerate(tp);
      let want = tabsCut(tp);
      for (const c of seq) { steps[c][0](e()); want = want.map(steps[c][1]); }
      D.tpGenerate(tp);
      same(tabsCut(tp), want, 0.25, shape.t + ' ' + seq);
      if (seq === 'qqqq' && shape.t === 'rect') assert.equal(e().turn, undefined, 'all the way round: nothing to remember');
      assert.ok(o);
    }
});
test('a shape with no tabs or start point is turned as it always was', () => {
  for (const shape of [SHAPES.rect, SHAPES.circle]) {
    const { e } = make(shape); D.DOC.toolpaths = [];
    D.rotateEnt(e(), 600, 500, Math.PI / 2); D.mirrorEnt(e(), 500, 0, 0, 1);
    assert.equal(e().turn, undefined);
  }
  const { e } = make(SHAPES.rect);
  D.rotateEnt(e(), 0, 0, Math.PI / 2); assert.ok(e().turn); D.rotateEnt(e(), 0, 0, 0.5);
  assert.equal(e().turn, undefined, 'an outline now: its points say it');
});
test('a group: every outline gets its own tabs, and only its own', () => {
  const sq = (x, y) => ({ t: 'rect', x, y, w: 100, h: 100 });
  const { tp, e, id } = make({ t: 'group', ents: [sq(50, 50), sq(400, 50)] });       // its tabs were made by themselves (tabCount)
  const mid = (x) => [[x + 50, 50 - R], [x + 100 + R, 100], [x + 50, 150 + R], [x - R, 100]];
  same(tabsCut(tp), mid(50).concat(mid(400)), 0.05, 'four each');
  assert.equal(tp.warning, null);
  D.moveEntity(e(), 350, 0); D.tpGenerate(tp);                                          // one part now where the other was
  same(tabsCut(tp), mid(400).concat(mid(750)), 0.05, 'moved');
  tp.tabPts = {}; D.tpTabsPlace(tp);                                                    // Clear
  tp.tabPts = { [id]: [[450, 50], [450, 150]] }; D.tpGenerate(tp);                       // none of its own on the second
  assert.match(tp.warning, /an outline in a group or text has no tabs of its own/);
  same(tabsCut(tp).filter(([x]) => x < 600), [[450, 50 - R], [450, 150 + R]], 0.05, 'the first');
  assert.ok(tabsCut(tp).filter(([x]) => x > 700).length >= 2, 'the second still gets some, as it did before');
});
test('Save G-code asks first when tabs run together, and not when they don’t', async () => {
  const later = () => new Promise((r) => setTimeout(r, 30)), el = (n) => D.document.getElementById(n);
  const { tp, id } = make(SHAPES.rect);
  let went = 0;
  D.tpDepthGate('Save anyway', () => went++); await later();
  assert.equal(went, 1); assert.ok(el('dlgModal').hidden);
  tp.tabPts = { [id]: [[100, 50], [103, 50]] }; D.tpGenerate(tp);
  D.tpDepthGate('Save anyway', () => went++); await later();
  assert.equal(went, 1); assert.ok(!el('dlgModal').hidden);
  assert.match(el('dlgModal').textContent, /Part: two tabs run together/);
  el('dlgCancel').click(); await later();
  assert.equal(went, 1, 'Cancel saves nothing');
  D.tpDepthGate('Save anyway', () => went++); await later(); el('dlgOk').click(); await later();
  assert.equal(went, 2);
});
test('resized, evenly or one way, the tabs spread with the shape; a circle too', () => {
  for (const [kind, sx, sy] of [['rect', 2, 2], ['rect', 1.5, 1], ['poly', 2.5, 2.5], ['poly', 1, 3]]) {
    const { tp, e, id } = make(SHAPES[kind]), was = plain(D.tpTabsNow(tp))[id];
    D.scaleEnt(e(), 10, 20, sx, sy); D.tpGenerate(tp);
    const now = plain(D.tpTabsNow(tp))[id];
    was.forEach(([x, y], i) => assert.ok(Math.hypot(now[i][0] - (10 + (x - 10) * sx), now[i][1] - (20 + (y - 20) * sy)) < 1e-6, kind));
    assert.equal(tabsCut(tp).length, 4); assert.equal(tp.warning, null);
  }
  for (const k of [0.3, 1.01, 4]) {
    const { tp, e } = make(SHAPES.circle), before = tabsCut(tp).map(([x, y]) => Math.atan2(y - 150, x - 150));
    D.scaleEnt(e(), 150, 150, k, k); D.tpGenerate(tp);
    const rr = 60 * k + R;
    same(tabsCut(tp), before.map((a) => [150 + rr * Math.cos(a), 150 + rr * Math.sin(a)]), rr * 0.03, 'circle x' + k);
    assert.equal(tp.warning, null);
  }
});
test('a corner changed on an outline leaves the tabs that are still on it where they were', () => {
  const { tp, e, id } = make(SHAPES.poly), was = plain(D.tpTabsNow(tp))[id];
  e().pts.splice(1, 1, [145, 60], [150, 65]);                       // a chamfered corner: one more edge
  D.tpGenerate(tp);
  assert.deepEqual(plain(D.tpTabsNow(tp))[id], was);
});
test('a start point stays with its shape', () => {
  const { tp, e, id } = make(SHAPES.rect);
  tp.startPts = { [id]: [200, 50] }; D.tpGenerate(tp);
  const first = () => { const m = plain(tp.moves).find((q) => q.g === 0 && q.x !== undefined); return [m.x, m.y]; };
  assert.ok(Math.hypot(first()[0] - 200, first()[1] - (50 - R)) < 0.05);
  D.moveEntity(e(), 400, 300); D.tpGenerate(tp);
  assert.ok(Math.hypot(first()[0] - 600, first()[1] - (350 - R)) < 0.05, 'starts at ' + first());
});
test('a start point on one outline of a group stays on that outline when the group moves', () => {
  const sq = (x, y) => ({ t: 'rect', x, y, w: 60, h: 60 });
  const { tp, e, id } = make({ t: 'group', ents: [sq(50, 50), sq(450, 50)] });
  tp.tabsOn = false; tp.startPts = { [id]: [80, 50] }; D.tpGenerate(tp);     // the bottom of the left-hand one
  D.moveEntity(e(), -400, 0); D.tpGenerate(tp);                               // the right-hand one is now where the left one was
  const firsts = plain(tp.moves).filter((m) => m.g === 0 && m.x !== undefined).map((m) => [m.x, m.y]);
  assert.ok(firsts.some(([x, y]) => Math.hypot(x + 320, y - (50 - R)) < 0.05), 'starts at ' + JSON.stringify(firsts));
});
test('moving XY zero keeps tabs and start points where they are on the part', () => {
  const { tp, e, id } = make(SHAPES.rect);
  tp.startPts = { [id]: [200, 50] }; D.tpGenerate(tp);
  D.moveEntity(e(), 100, 100); D.tpGenerate(tp);                    // and after the shape has moved as well
  const before = tabsCut(tp), st = plain(D.tpStartsNow(tp))[id], at = [e().x, e().y];
  D.setJobOrigin('center');
  const dx = e().x - at[0], dy = e().y - at[1];
  assert.ok(Math.abs(dx) > 100, 'the drawing moved');
  const t = D.DOC.toolpaths[0]; D.tpGenerate(t);
  same(tabsCut(t), before.map(([x, y]) => [x + dx, y + dy]), 0.02, 'XY zero moved');
  const s2 = plain(D.tpStartsNow(t))[id];
  assert.ok(Math.hypot(s2[0] - st[0] - dx, s2[1] - st[1] - dy) < 1e-6);
});
test('the editor: opened on a moved shape, or the shape moved while it is open, the tabs are where they should be', () => {
  for (const when of ['before', 'during']) {
    const { tp, e } = make(SHAPES.rect), before = tabsCut(tp);
    if (when === 'before') D.moveEntity(e(), 400, 300);
    D.cutOpen(tp); D.CUT.toolChosen = true;
    if (when === 'during') D.moveEntity(e(), 400, 300);
    D.cutApply();
    const t = D.tpList()[0];
    same(tabsCut(t), before.map(([x, y]) => [x + 400, y + 300]), 0.02, 'moved ' + when);
    D.moveEntity(e(), -100, 50); D.tpGenerate(t);
    same(tabsCut(t), before.map(([x, y]) => [x + 300, y + 350]), 0.02, 'and again after Update');
  }
});
test('the editor: after a move, clicking a tab where it is now takes it away', () => {
  const { tp, e, id } = make(SHAPES.rect);
  D.moveEntity(e(), 400, 300); D.VIEW.scale = 4;
  D.cutOpen(tp);
  const pt = plain(D.CUT.tabPts)[id][0];
  assert.ok(Math.hypot(pt[0] - tp.tabPts[id][0][0] - 400, pt[1] - tp.tabPts[id][0][1] - 300) < 1e-6);
  D.cutTabClick({ x: pt[0], y: pt[1] });
  assert.equal(D.CUT.tabPts[id].length, 3);
  assert.equal(tp.tabPts[id].length, 4, 'the toolpath itself is unchanged until Update');
});
test('tabs added where others were before the shape moved are their own', () => {
  const sq = { t: 'rect', x: 50, y: 50, w: 100, h: 100 };
  for (const how of ['Add', 'made again']) {
    const { tp, e } = make(sq);
    D.moveEntity(e(), 50, 50);                                        // its right-hand tab's old place, (150, 100), is now its bottom one's
    if (how === 'Add') { D.cutOpen(tp); D.CUT.tabPts = {}; D.cutRender(); D.cutOpen(tp); D.moveEntity(e(), 50, 50); D.CUT.tabPts = {}; D.tpAddEvenTabs(D.CUT, 4); D.CUT.toolChosen = true; D.cutApply(); }
    else { tp.tabPts = null; D.tpGenerate(tp); }
    const t = D.tpList()[0], x = e().x, y = e().y;
    D.moveEntity(e(), 7, 9); D.tpGenerate(t);
    same(tabsCut(t), [[x + 57, y + 9 - R], [x + 107 + R, y + 59], [x + 57, y + 109 + R], [x + 7 - R, y + 59]], 0.05, how);
  }
});
test('saved and opened again, then moved; and a drawing saved before tabs kept their places', () => {
  for (const old of [false, true]) {
    const { tp } = make(SHAPES.poly), before = tabsCut(tp), d = JSON.parse(D.docForStorage());
    if (old) d.toolpaths.forEach((t) => { delete t.tabAt; delete t.startAt; });
    D.DOC = d; D.tpRebuildAll();
    D.moveEntity(D.DOC.ents[0], 350, 500); D.tpGenerate(D.DOC.toolpaths[0]);
    same(tabsCut(D.DOC.toolpaths[0]), before.map(([x, y]) => [x + 350, y + 500]), 0.02, old ? 'an older drawing' : 'saved');
  }
});
test('opening a drawing saved before this, whose tabs had slid, says which toolpath to check, once', () => {
  for (const [moved, said] of [[0, false], [0.5, false], [67, true]]) {
    make(SHAPES.poly);
    const d = JSON.parse(D.docForStorage()); d.toolpaths.forEach((t) => { delete t.tabAt; });
    const q = d.ents[0]; q.pts = q.pts.map(([x, y]) => [x + moved, y + moved]);
    D.DOC = d; D.MSG_LOG.length = 0; D.tpRebuildAll();
    const has = () => D.MSG_LOG.some((m) => /Check the tabs on “Part”/.test(m.title));
    assert.equal(has(), said, 'moved ' + moved);
    D.MSG_LOG.length = 0; D.tpRebuildAll();
    assert.ok(!has(), 'not again');
  }
  const { e } = make(SHAPES.poly);
  D.moveEntity(e(), 400, 300); D.MSG_LOG.length = 0; D.tpRebuildAll();
  assert.ok(!D.MSG_LOG.some((m) => /Check the tabs/.test(m.title)), 'tabs that follow are fine');
});
test('undo after a move puts the tabs back with the shape', () => {
  const { tp, e } = make(SHAPES.poly), before = tabsCut(tp);
  D.persist(); D.pushUndo('Move'); D.moveEntity(e(), 350, 500); D.tpGenerate(tp); D.persist();
  D.doUndo();
  const t = D.DOC.toolpaths[0]; D.tpGenerate(t);
  assert.equal(D.DOC.ents[0].pts[0][0], 60, 'the shape is back');
  same(tabsCut(t), before, 0.02, 'undone');
});
test('tabs that run together are said, and tabs that do not are not', () => {
  const { tp, id } = make(SHAPES.rect);
  assert.equal(tp.warning, null);
  tp.tabPts = { [id]: [[100, 50], [103, 50], [200, 250]] }; D.tpGenerate(tp);
  assert.match(tp.warning, /two tabs run together/);
  tp.tabPts = { [id]: [[100, 50], [112, 50], [200, 250]] }; D.tpGenerate(tp);
  assert.equal(tp.warning, null);
  tp.tabPts = { [id]: [[50, 51.5], [51.5, 50]] }; D.tpGenerate(tp);   // either side of the corner the outline starts at
  assert.match(tp.warning, /run together/);
  tp.tabsOn = false; D.tpGenerate(tp);
  assert.equal(tp.warning, null);
});
