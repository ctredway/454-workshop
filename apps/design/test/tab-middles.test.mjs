// Tabs go in the middles of straight edges (Clint, 2026-12-20: "putting tabs near the mid point of straight vectors would
// be preferable"), and a cut with leads starts between two tabs, not on one. Spread evenly by distance round the outline,
// a 200 x 100 rectangle's 3 tabs landed two on corners, and a square's 2 both on corners.
// On Design's real sources:  node --test 'apps/design/test/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { loadDesign } from './harness.mjs';

const plain = (v) => JSON.parse(JSON.stringify(v));
const D = loadDesign({ cam: true });
const run = (code) => vm.runInContext(code, D);
const r1 = (p) => p.map((v) => Math.round(v * 10) / 10);
const sortPts = (ps) => ps.map(r1).sort((a, b) => a[0] - b[0] || a[1] - b[1]);

// the tabs Add evenly (and Make toolpaths, templates...) puts on one shape, as [x, y]
function tabsOn(ent, n, { len = 4, dia = 6.35, have } = {}) {
  return plain(run(`(function(){
    DOC.layers=[{id:'L1',name:'L',visible:true,locked:false}]; DOC.activeLayer='L1'; delete DOC.sheets;
    DOC.ents=[Object.assign({layer:'L1'}, ${ent})]; var id = entId(DOC.ents[0]);
    var tp = {ents:[id], tabsOn:true, tabCount:${n}, tabLen:${len}, dia:${dia}, tabPts:{}};
    ${have ? `tp.tabPts[id] = ${JSON.stringify(have)};` : ''}
    tpAddEvenTabs(tp, ${n});
    return tp.tabPts[id];
  })()`));
}
const RECT = "{t:'rect', x:0, y:0, w:200, h:100}", SQUARE = "{t:'rect', x:0, y:0, w:100, h:100}";

test('a rectangle: a tab in the middle of each side, the long sides first', () => {
  assert.deepEqual(sortPts(tabsOn(RECT, 4)), [[0, 50], [100, 0], [100, 100], [200, 50]]);
  assert.deepEqual(sortPts(tabsOn(RECT, 2)), [[100, 0], [100, 100]]);
  assert.deepEqual(sortPts(tabsOn(RECT, 3)), [[100, 0], [100, 100], [200, 50]]);
});

test('a square with 2 tabs: opposite sides, not on corners', () => {
  assert.deepEqual(sortPts(tabsOn(SQUARE, 2)), [[50, 0], [50, 100]]);
});
test('an outline drawn from part way along a side: that side is still one edge', () => {
  const t = tabsOn("{t:'path', closed:true, pts:[[60,0,0],[200,0,0],[200,100,0],[0,100,0],[0,0,0]]}", 2);
  assert.deepEqual(sortPts(t), [[100, 0], [100, 100]]);
});

test('more tabs than sides: spread along the longest sides, none near a corner', () => {
  const t = sortPts(tabsOn(RECT, 6));
  assert.deepEqual(t, [[0, 50], [50, 0], [50, 100], [150, 0], [150, 100], [200, 50]]);
});

test('an L: every tab on a straight edge, clear of the corners', () => {
  const t = tabsOn("{t:'path', closed:true, pts:[[0,0,0],[150,0,0],[150,50,0],[50,50,0],[50,120,0],[0,120,0]]}", 4);
  const corners = [[0, 0], [150, 0], [150, 50], [50, 50], [50, 120], [0, 120]];
  assert.equal(t.length, 4);
  for (const p of t) assert.ok(Math.min(...corners.map((c) => Math.hypot(c[0] - p[0], c[1] - p[1]))) >= 4 / 2 + 6.35 / 2 + 3, 'near a corner: ' + p);
});

test('a slot with round ends: on the straight sides', () => {
  const t = tabsOn("{t:'path', closed:true, pts:[[40,0,0],[260,0,1],[260,80,0],[40,80,1]]}", 2);
  assert.equal(t.length, 2);
  for (const p of t) { assert.ok(Math.abs(p[1]) < 0.02 || Math.abs(p[1] - 80) < 0.02, 'not on a straight side: ' + p); assert.ok(Math.abs(p[0] - 150) < 1, 'not near the middle: ' + p); }
});

test('a circle, or a shape whose edges are too short for a tab: evenly round, as before', () => {
  const even = (ent, n) => plain(run(`(function(){ DOC.ents=[Object.assign({layer:'L1'}, ${ent})]; var o = tpOutlinesById([entId(DOC.ents[0])])[0]; return Cam.evenTabPoints(o.loop, ${n}); })()`));
  const C = "{t:'circle', cx:0, cy:0, r:50}", SMALL = "{t:'rect', x:0, y:0, w:15, h:15}";
  assert.deepEqual(tabsOn(C, 4), even(C, 4));
  assert.deepEqual(tabsOn(SMALL, 4), even(SMALL, 4));          // 15 mm sides: under the tab, the bit and 3 mm each side
  assert.deepEqual(sortPts(tabsOn("{t:'rect', x:0, y:0, w:40, h:17}", 2)), [[20, 0], [20, 17]]);   // 17 mm: just long enough
  // more than its sides can hold (two on each 40 mm side, one on each 17): evenly round, not crowded together
  assert.deepEqual(tabsOn("{t:'rect', x:0, y:0, w:40, h:17}", 8), even("{t:'rect', x:0, y:0, w:40, h:17}", 8));
  // mostly curve: a half circle's straight side is under half its outline, so not all four on it
  const HALF = "{t:'path', closed:true, pts:[[0,0,0],[80,0,1]]}";
  assert.deepEqual(tabsOn(HALF, 4), even(HALF, 4));
});

test('adding again leaves the tabs there and fills in between', () => {
  const first = tabsOn(RECT, 4), both = tabsOn(RECT, 4, { have: first });
  assert.equal(both.length, 8);
  assert.deepEqual(both.slice(0, 4), first, 'the tabs already there moved');
  for (let i = 0; i < both.length; i++) for (let j = 0; j < i; j++)
    assert.ok(Math.hypot(both[i][0] - both[j][0], both[i][1] - both[j][1]) > 20, 'two tabs on top of each other: ' + both[i] + ' ' + both[j]);
});

test('a group: each outline gets its own tabs in its own middles', () => {
  const t = plain(run(`(function(){
    DOC.ents=[{layer:'L1', t:'group', ents:[{t:'rect', x:0, y:0, w:200, h:100}, {t:'rect', x:300, y:0, w:100, h:100}]}];
    var id = entId(DOC.ents[0]), tp = {ents:[id], tabsOn:true, tabCount:2, tabLen:4, dia:6.35, tabPts:{}};
    tpAddEvenTabs(tp, 2); return tp.tabPts[id];
  })()`));
  assert.deepEqual(sortPts(t), [[100, 0], [100, 100], [350, 0], [350, 100]]);
});
test('a group, adding again: each outline counts only its own tabs', () => {
  const t = plain(run(`(function(){
    DOC.ents=[{layer:'L1', t:'group', ents:[{t:'rect', x:0, y:0, w:200, h:100}, {t:'rect', x:300, y:0, w:100, h:60}]}];
    var id = entId(DOC.ents[0]), tp = {ents:[id], tabsOn:true, tabCount:2, tabLen:4, dia:6.35, tabPts:{}};
    tpAddEvenTabs(tp, 2); tpAddEvenTabs(tp, 2); return tp.tabPts[id];
  })()`));
  assert.deepEqual(sortPts(t), [[0, 50], [100, 0], [100, 100], [200, 50], [300, 30], [350, 0], [350, 60], [400, 30]]);
});

test('Make toolpaths: a part cut out gets its tabs in the middles of its sides', () => {
  const t = plain(run(`(function(){
    DOC.stock = Object.assign({}, DOC.stock, {w: 500, h: 300, t: 12, zero: 'top', origin: 'fl'});
    DOC.ents=[{layer:'L1', t:'rect', x:10, y:10, w:200, h:100}]; DOC.dims = []; DOC.keeps = []; DOC.toolpaths = [];
    TOOLLIB = {machines: [{id: 'm1', name: 'XXL'}], materials: [{id: 'mat1', name: 'Plywood'}], tools: [{id: 'em14', name: '1/4 in end mill',
      diameter: 6.35, units: 'mm', typeName: 'End Mill', angle: 0, flat: 0, type: 0, numbers: {}, fluteLength: 25, cuts: []}]};
    UICFG.recentTools = ['em14']; UICFG.libMachine = 'm1'; UICFG.libMaterial = 'mat1'; UICFG.tabs = {count: 4, len: 6, thk: 2, style: 'flat'};
    persist();
    var plan = autoPlan('em14'); var tp = plan.tps.map(function (p) { return p.tp; }).filter(function (x) { return x.tabsOn; })[0];
    tpEnsureTabs(tp); return tp.tabPts[tp.ents[0]];
  })()`));
  assert.deepEqual(sortPts(t), [[10, 60], [110, 10], [110, 110], [210, 60]]);
});

// where a profile's cut starts: the first point it cuts at, on the path round the part
function start(opts) {
  return plain(run(`(function(){
    var r = Cam.profile(Object.assign({outline: [[0,0],[200,0],[200,100],[0,100]], side:'outside', toolDia:6.35, depth:6, passDepth:3,
      lead:{type:'arc', size:6.35}, ramp:{length:25}}, ${JSON.stringify(opts)}));
    var m = r.moves.filter(function (m) { return m.g === 1 && m.x !== undefined; })[0];
    return [m.x, m.y];
  })()`));
}
test('with leads, the cut starts between two tabs on the longest edge, not on a tab', () => {
  const tabs = { length: 4, thickness: 1.5, at: [[100, 0], [200, 50], [100, 100], [0, 50]] };
  const s = start({ tabs });
  const on = (p) => Math.abs(p[1] - 103.185) < 0.01 || Math.abs(p[1] + 3.185) < 0.01;
  assert.ok(on(s), 'not on a long edge: ' + s);
  assert.ok(Math.abs(s[0] - 100) > 2 + 3.175 + 20, 'starts at the tab: ' + s);
  assert.ok(s[0] > 20 && s[0] < 180, 'starts near a corner: ' + s);
  assert.ok(Math.abs(start({})[0] - 100) < 2.1, 'without tabs it should still start mid-way along: ' + start({}));
  // a tab placed elsewhere leaves the middle free: it starts there as before
  assert.ok(Math.abs(start({ tabs: { length: 4, thickness: 1.5, at: [[200, 50], [0, 50]] } })[0] - 100) < 2.1);
});
