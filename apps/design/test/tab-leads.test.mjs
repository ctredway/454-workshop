// Tabs keep their wood whatever else the profile does: a finishing pass, a lead in and out, a ramp. One tab is put
// at places all round an outline, with the cut starting in the same place, and every move is checked against the
// wood the tab is made of. (A finishing pass with a lead that started at a tab cut it right off, and a ramp ending
// just inside a tab trimmed its end.) Everywhere else the cut must still reach its full depth.
//   node --test 'apps/design/test/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { loadDesign } from './harness.mjs';
const require = createRequire(import.meta.url);
globalThis.Geom = globalThis.Geom || require('../../../geom.js');
const Cam = require('../../../cam.js');

const DIA = 6.35, R = DIA / 2, FLOOR = -12.2, TOP = -11, LEN = 6;
const SQUARE = [[0, 0], [100, 0], [100, 100], [0, 100]];
const CIRCLE = Array.from({ length: 90 }, (_, i) => [50 + 50 * Math.cos(i * Math.PI / 45), 50 + 50 * Math.sin(i * Math.PI / 45)]);

const cut = (o) => Cam.profile(Object.assign({ toolDia: DIA, depth: -FLOOR, passDepth: 4, safeZ: 5, feed: 1000, plunge: 300 }, o,
  { stepFinal: o.fin ? 0.3 : 0, finishPass: !!o.fin, lead: o.lead ? { type: o.lead, size: DIA } : null, ramp: { length: o.ramp || 0 },
    tabs: { length: LEN, thickness: TOP - FLOOR, shape: o.shape, at: [o.tab] } })).moves;

// the cutting moves, with where each starts
function segs(moves) {
  let x = 0, y = 0, z = 5; const out = [];
  for (const m of moves) { const X = m.x ?? x, Y = m.y ?? y, Z = m.z ?? z; out.push([x, y, z, X, Y, Z]); x = X; y = Y; z = Z; }
  return out;
}
// how far the cutter goes below the tab's surface anywhere in the tab's wood: along is from its middle, across the slot.
// place(along, across) gives the point. The few hundredths allowed sideways are the engine's 0.01 mm padding.
function cutInto(moves, shape, place, slack) {
  const pts = []; let deep = 0;
  for (let i = 0; i <= 20; i++) for (let j = 0; j <= 8; j++) {
    const a = -LEN / 2 + LEN * i / 20, p = place(a, DIA * j / 8);
    pts.push([p[0], p[1], shape === '3d' ? FLOOR + (TOP - FLOOR) * (1 - Math.abs(a) / (LEN / 2)) : TOP]);
  }
  const mid = place(0, R);
  for (const [x, y, z, X, Y, Z] of segs(moves)) {
    if (Math.min(z, Z) >= TOP) continue;
    if (Math.max(x, X) < mid[0] - 12 || Math.min(x, X) > mid[0] + 12 || Math.max(y, Y) < mid[1] - 12 || Math.min(y, Y) > mid[1] + 12) continue;
    const n = Math.max(1, Math.ceil(Math.hypot(X - x, Y - y) / 0.2));
    for (let k = 0; k <= n; k++) {
      const t = k / n, cx = x + (X - x) * t, cy = y + (Y - y) * t, cz = z + (Z - z) * t;
      if (cz >= TOP || Math.hypot(cx - mid[0], cy - mid[1]) > 12) continue;
      for (const p of pts) if (p[2] - cz > deep && (p[0] - cx) ** 2 + (p[1] - cy) ** 2 < (R - slack) ** 2) deep = p[2] - cz;
    }
  }
  return deep;
}
// is the middle of the slot cut to the floor at this point?
const reached = (all, p) => all.some(([x, y, z, X, Y, Z]) => {
  if (z > FLOOR + 1e-6 || Z > FLOOR + 1e-6) return false;
  const dx = X - x, dy = Y - y, L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((p[0] - x) * dx + (p[1] - y) * dy) / L2)) : 0;
  return Math.hypot(p[0] - x - t * dx, p[1] - y - t * dy) < 0.05;
});

const ways = [];
for (const lead of [null, 'arc', 'line']) for (const ramp of [0, 4 * DIA]) for (const passDepth of [4, 13]) for (const fin of [false, true]) ways.push({ lead, ramp, passDepth, fin });
// Places are some way apart, and each sweep starts a little further along than the last, so between them they come
// close to everywhere without trying every one every way (which takes minutes).
const STEP = 6; let sweep = 0; const stagger = () => (sweep++ * 0.85) % STEP;
const said = (w) => JSON.stringify(w);

for (const side of ['outside', 'inside']) for (const shape of ['flat', '3d'])
  test(`${shape} tabs along a straight side, ${side}: whole, wherever they are from the start, and cut through beside them`, () => {
    const s = side === 'outside' ? -1 : 1;
    for (const w of ways) for (const climb of [true, false]) for (const startX of [50, 4]) for (let c = 12 + stagger(); c <= 88; c += STEP) {
      const moves = cut({ ...w, outline: SQUARE, side, shape, climb, tab: [c, 0], startAt: [startX, 0] });
      const deep = cutInto(moves, shape, (a, q) => [c + a, s * q], 0.03);
      assert.ok(deep < 0.02, `${said(w)} climb ${climb}, start ${startX}, tab ${c}: cut ${deep.toFixed(2)} mm into the tab`);
      const all = segs(moves).filter((m) => m[2] <= FLOOR + 1e-6 && m[5] <= FLOOR + 1e-6).filter((m) => Math.abs(m[1] - s * R) < 0.05 || Math.abs(m[4] - s * R) < 0.05);
      for (let x = 6; x <= 94; x += 2) if (Math.abs(x - c) > LEN / 2 + R + 0.05)
        assert.ok(reached(all, [x, s * (R + 0.01)]), `${said(w)} climb ${climb}, start ${startX}, tab ${c}: not cut through at ${x}`);
    }
  });

test('tabs round a circle, outside and inside: whole, wherever they are from the start', () => {
  for (const side of ['outside', 'inside']) for (const shape of ['flat', '3d']) for (const w of ways) for (let deg = -60 + 2 * stagger(); deg <= 60; deg += 2 * STEP) {
    const s = side === 'outside' ? 1 : -1, t = deg * Math.PI / 180, rm = 50 + s * R;
    const moves = cut({ ...w, outline: CIRCLE, side, shape, climb: true, tab: [50 + 50 * Math.cos(t), 50 + 50 * Math.sin(t)], startAt: [100, 50] });
    const deep = cutInto(moves, shape, (a, q) => [50 + (50 + s * q) * Math.cos(t + a / rm), 50 + (50 + s * q) * Math.sin(t + a / rm)], 0.3);
    assert.ok(deep < 0.05, `${side} ${shape} ${said(w)}, tab at ${deg} degrees: cut ${deep.toFixed(2)} mm into the tab`);
  }
});

test('in Design: a square with 4 tabs spread, a lead and a finishing pass keeps all four', () => {
  const D = loadDesign({ cam: true });
  const set = (id, v, ev) => { const el = D.document.getElementById(id); el.value = String(v); el.dispatchEvent(new D.Event(ev || 'input', { bubbles: true })); };
  const tick = (id, on) => { const el = D.document.getElementById(id); if (el.checked !== on) el.click(); };
  D.DOC.stock = Object.assign({}, D.DOC.stock, { w: 200, h: 160, t: 12, zero: 'top' });
  D.DOC.layers = [{ id: 'L1', name: 'Layer 1', visible: true, locked: false }]; D.DOC.activeLayer = 'L1';
  D.DOC.ents = [{ t: 'rect', x: 20, y: 20, w: 100, h: 100, layer: 'L1' }]; D.DOC.toolpaths = [];
  D.SEL = [0]; D.cutOpen(null); set('cutType', 'outside', 'change'); D.CUT.toolChosen = true; set('cutDia', DIA);
  tick('cutThrough', true); set('cutStep', 4);
  tick('cutTabsOn', true); set('cutTabs', 4); set('cutTabLen', LEN); set('cutTabThk', 1); set('cutTabStyle', 'flat', 'change');
  D.document.getElementById('cutTabSpread').click();
  set('cutLead', 'arc', 'change'); set('cutAllow', 0.3); tick('cutFinPass', true); D.CUT.toolChosen = true; D.cutApply();
  const tp = D.tpList().at(-1), pts = tp.tabPts[tp.ents[0]];
  assert.ok(tp.finishPass && tp.leadType === 'arc' && pts.length === 4, 'set up as meant');
  for (const p of pts) {
    const flat = p[1] === 20 || p[1] === 120, s = (flat ? p[1] : p[0]) < 70 ? -1 : 1;
    const deep = cutInto(tp.moves, 'flat', (a, q) => flat ? [p[0] + a, p[1] + s * q] : [p[0] + s * q, p[1] + a], 0.03);
    assert.ok(deep < 0.02, `the tab at ${p}: cut ${deep.toFixed(2)} mm into it`);
  }
});
