// Pocket groups: each outermost outline, with every picked shape inside it as an island. Shapes
// inside an island are pockets again; the distance field works that out by itself, so they simply
// go along with their outermost outline.
function tpPocketGroups(ids){
  var outs = tpOutlinesById(ids);
  var inside = outs.map(function () { return 0; });
  outs.forEach(function (a, i) {
    outs.forEach(function (b, j) {
      if (i === j) return;
      var p = a.loop[0];
      if (Geom.pointInLoop(p[0], p[1], b.loop) && Math.abs(Geom.area(b.loop)) > Math.abs(Geom.area(a.loop))) inside[i]++;
    });
  });
  var groups = [];
  outs.forEach(function (o, i) {
    if (inside[i] !== 0) return;
    var g = {outline: o.loop, islands: [], ids: [o.id]};
    outs.forEach(function (q, j) {
      if (j === i || inside[j] === 0) return;
      if (Geom.pointInLoop(q.loop[0][0], q.loop[0][1], o.loop)){ g.islands.push(q.loop); g.ids.push(q.id); }
    });
    groups.push(g);
  });
  return groups;
}
// Drill positions: the centre of each circle, or the middle of any other closed shape. Also how
// big each one is, so a drill that doesn't match the holes drawn can be pointed out.
function tpDrillPoints(ids){
  var out = [];
  ids.forEach(function (id) {
    var e = entById(id);
    if (!e) return;
    if (e.t === 'circle'){ out.push({p: [e.cx, e.cy], dia: e.r * 2, id: id}); return; }
    var o = tpOutlinesById([id])[0];
    if (!o) return;
    var xs = o.loop.map(function (q) { return q[0]; }), ys = o.loop.map(function (q) { return q[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    out.push({p: [(x0 + x1) / 2, (y0 + y1) / 2], dia: Math.min(x1 - x0, y1 - y0), id: id});
  });
  return out;
}
// Tabs live on the drawn outline, one list per shape, so they stay put when the cutter changes.
// Toolpaths saved before tabs were placed by hand only had a count: give those their tabs once.
function tpEnsureTabs(tp){
  if (!tp.tabsOn || tp.tabPts) return;
  tp.tabPts = {};
  tpAddEvenTabs(tp, tp.tabCount || 4);                  // (a group's or text's every outline: it was only the last one's)
}
// The "add evenly" helper: adds to what is there, one batch per shape: in the middles of straight edges where the shape
// has them (Cam.edgeTabPoints), each with room for the tab and the cutter beside it and 3 mm to spare; else evenly round.
function tpTabClear(tp){ return (tp.tabLen || 4) / 2 + (tp.dia > 0 ? tp.dia : 6.35) / 2 + 3; }
function tpAddEvenTabs(tp, n){
  tp.tabPts = tp.tabPts || {};
  tpTabsSettle(tp);                                      // or one put where another was before its shape moved would be taken for it
  var clear = tpTabClear(tp);
  tpOutlinesById(tp.ents).forEach(function (o) {
    var have = (tp.tabPts[o.id] || []).filter(function (p) {   // a group's or text's: only this outline's own
      var q = Cam.pointAt(o.loop, Cam.distanceAlong(o.loop, p[0], p[1]));
      return Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.5;
    });
    tp.tabPts[o.id] = (tp.tabPts[o.id] || []).concat(Cam.edgeTabPoints(o.loop, n, clear, have));
  });
}
function tpTabTotal(tp){
  var n = 0;
  if (tp.tabPts) tp.ents.forEach(function (id) { n += (tp.tabPts[id] || []).length; });
  return n;
}

// How a profile or pocket enters the material on each pass: a ramp, sloping down along the cut over this
// length, or 0 for a straight plunge (Ramp off). No length set means 4 times the cutter's diameter, at least
// 4 mm, and follows the cutter. Toolpaths saved before the setting existed ramp, as they always did.
function tpRampDefault(tp){ return Math.max(4, (tp.dia || 0) * 4); }
function tpRamp(tp){ return tp.rampOff ? 0 : (tp.rampLen > 0 ? tp.rampLen : tpRampDefault(tp)); }

// Build (or rebuild) the moves for one toolpath, then check how deep they really go (tpPastMaterial): every
// toolpath that's made or recalculated is checked, however its depth was set.
function tpGenerate(tp){
  tpEnsureTabs(tp);
  tpTabsPlace(tp);                                        // where on its shapes each tab and start point is (tab-follow.js)
  tpGenerateMoves(tp);
  tp.past = camReady() ? tpPastMaterial(tp) : null;
  if (typeof tpDoneKeep === 'function') tpDoneKeep(tp);   // kept, so undo can have it back without working it out
  tpGenerate.last = tp;                                   // the editor reads its preview's depth from this
  return tp;
}
// How far below the bottom of the material the moves go, from the deepest point actually cut (so it's right for
// every kind of toolpath: a pocket's floor, a V-carve's deepest V, a drill's tip, a ramp): null if they stay in
// the material, or go through it only by the overcut a through cut asks for. {depth, past, t} in mm, where depth
// is below the top of the material. Also null when the material's thickness isn't set: there's nothing to check
// against (tpDepthUnchecked says so).
function tpPastMaterial(tp){
  if (!(DOC.stock && DOC.stock.t > 0) || !tp.moves) return null;
  var z = 0, deepest = Infinity;
  tp.moves.forEach(function (m) { if (m.z !== undefined) z = m.z; if (m.g === 1 && z < deepest) deepest = z; });
  if (!isFinite(deepest)) return null;
  var top = tpSurface(), bottom = top - DOC.stock.t, past = bottom - deepest;
  if (past <= 1e-3) return null;
  if (tp.through && past <= (tp.over === undefined ? 0.2 : tp.over) + 1e-3) return null;   // the overcut, on purpose
  return {depth: top - deepest, past: past, t: DOC.stock.t};
}
// The check now, from the toolpath's moves and the material as it is now: read fresh every time, because a
// change of thickness doesn't always change the moves (a pocket with Z zero on top), so a stored answer goes stale.
function tpPastNow(tp){ if (camReady() && tp.moves && tpStale(tp)) tpGenerate(tp); return (tp.past = camReady() ? tpPastMaterial(tp) : null); }
// What to say about it: "goes 15.00 mm deep: through the 12.00 mm material and 3.00 mm into the spoilboard"
function tpPastSay(tp){
  var p = tp.past; if (!p) return '';
  return 'goes ' + fmtDisp(p.depth) + ' ' + unitTag() + ' deep: through the ' + fmtDisp(p.t) + ' ' + unitTag() + ' material and ' +
         fmtDisp(p.past) + ' ' + unitTag() + ' into the spoilboard' +
         (tp.side === 'vcarve' ? '. Set a max depth' : tp.through ? ', more than the overcut' : '. Tick Through if that’s meant');
}
// After a change that can move depths (the material's thickness, a parameter): recalculate what it touched, and
// name every toolpath that now goes past the material and didn't before. before: tpPastIds() from before the change.
function tpPastIds(){ return tpList().filter(function (tp) { return tpPastNow(tp); }).map(function (tp) { return tp.id; }); }
function tpPastNotice(before){
  if (!camReady()) return [];
  var now = tpList().filter(function (tp) { return tpPastNow(tp) && before.indexOf(tp.id) < 0; });
  if (now.length) toast('warn', now.length === 1 ? now[0].name + ' now cuts past the material' : now.length + ' toolpaths now cut past the material',
                        now.slice(0, 4).map(function (tp) { return tp.name + ' ' + tpPastSay(tp) + '.'; }).join(' '));
  return now;
}
// Toolpaths whose depth can't be checked: the material's thickness isn't set (through cuts already refuse)
function tpDepthUnchecked(){ return !(DOC.stock && DOC.stock.t > 0); }
// Thicker than this, the material's thickness is asked about (Job setup) and cuts this deep before saving G-code: more
// than most machines' Z can reach, and nearly always a slip, such as 11.9 typed with Job setup in inches (302 mm:
// Clint's bookstand, twice, 2026-10-22 and 23; through cuts 117 passes deep, and Design slowed to a crawl).
var THICK_ASK_MM = 100;
function thickSay(mm){ return (+mm.toFixed(2)) + ' mm (' + (+(mm / 25.4).toFixed(3)) + ' in)'; }
// The cutting length of a toolpath's bit, in mm, from the tool library (0: not known)
function tpFluteMM(tp){
  var t = tp.toolId && typeof libTool === 'function' ? libTool(tp.toolId) : null, f = t ? +t.fluteLength : 0;
  return f > 0 ? f * (t.units === 'in' ? 25.4 : 1) : 0;
}
// Why a toolpath goes deeper than it should be able to, or null: past its bit's cutting length (V-bits and chamfers
// are left out: their depth is the cone's), or deeper than THICK_ASK_MM
function tpTooDeep(tp){
  var d = tpDepth(tp), fl = tpFluteMM(tp);
  if (tp.side !== 'vcarve' && tp.side !== 'chamfer' && fl > 0 && d > fl + 0.01)
    return 'goes ' + fmtDisp(d) + ' ' + unitTag() + ' deep, past its bit’s ' + fmtDisp(fl) + ' ' + unitTag() + ' cutting length';
  if (d > THICK_ASK_MM) return 'goes ' + thickSay(d) + ' deep, more than most machines can reach';
  return null;
}
function tpGenerateMoves(tp){
  if (!camReady()) return tp;
  if (tp.side === 'pocket'){
    var groups = tpPocketGroups(tp.ents), pm = [], warnP = null, rings = 0; tp.rasterLines = 0;
    var zs = tpSurface(), rs = tpRestSource(tp), restRuns = 0;
    // a clean-up after a larger bit: where that bit's centre could go (its radius, the flattening tolerance,
    // and any allowance it left on the walls without a finishing pass)
    var rest = rs ? {toolDia: rs.dia, level: rs.dia / 2 + 0.01 + (rs.allowance > 0 && !rs.finishPass ? rs.allowance : 0)} : null;
    groups.forEach(function (g) {
      var pr = Cam.pocket({outline: g.outline, islands: g.islands, toolDia: tp.dia,
                           stepover: tp.dia * (tp.stepoverPct || 40) / 100, depth: tpDepth(tp), passDepth: tp.step,
                           strategy: tp.pocketClear === 'raster' ? 'raster' : 'offset', rasterAngle: tp.rasterAngle || 0,
                           allowance: tp.allowance || 0, finishPass: !!tp.finishPass,
                           z0: zs, safeZ: zs + (tp.safeZ || 6), feed: tp.feed, plunge: tp.plunge || Math.round(tp.feed / 2),
                           climb: tp.climb !== false, ramp: {length: tpRamp(tp), slow: !!tp.rampSlow}, rest: rest});
      if (pr.warning) warnP = pr.warning;
      restRuns += pr.restRuns || 0;
      rings += pr.rings || 0; tp.rasterLines = (tp.rasterLines || 0) + (pr.rasterLines || 0);
      pr.moves.forEach(function (m) { pm.push(m); });
    });
    tp.moves = pm;
    tp.rings = rings;
    tp.islands = groups.reduce(function (s2, g) { return s2 + g.islands.length; }, 0);
    tp.warning = groups.length ? warnP : 'nothing to pocket: pick closed shapes';
    tp.restRuns = rs ? restRuns : undefined;
    if (!tp.warning && tp.restFrom) tp.warning = tpRestProblem(tp) || tpRestNote(tp) || null;
    tp.sig = tpSignature(tp.ents) + tpStockSig(tp);
    return tp;
  }
  if (tp.side === 'vcarve'){
    // made before 0.134.0 with a tapered ball nose from the library: it was carved as a sharp V-bit, far too deep.
    // Its ball comes from the library now, once (vBall then says either way).
    if (tp.vBall === undefined && tp.toolId && typeof libTool === 'function'){
      var lt = libTool(tp.toolId);
      if (lt && +lt.type === 5 && lt.tipRadius > 0){ tp.vBall = true; tp.vTipR = +(lt.tipRadius * (lt.units === 'in' ? 25.4 : 1)).toFixed(4); tp.vTip = 0; }
    }
    var vz = tpSurface(), vclr = tpClearingOf(tp);
    var vr = Cam.vcarve({loops: tpOutlinesById(tp.ents).map(function (o) { return o.loop; }), angle: tp.vAngle || 60, tip: tp.vBall ? 0 : tp.vTip || 0, tipR: tp.vBall ? tp.vTipR || 0 : 0,
                         maxDepth: tp.vcMax > 0 ? tp.vcMax : 0, startDepth: tp.vcStart > 0 ? tp.vcStart : 0, passDepth: tp.step > 0 ? tp.step : 0,
                         z0: vz, safeZ: vz + (tp.safeZ || 6), feed: tp.feed, plunge: tp.plunge || Math.round(tp.feed / 2),
                         clear: vclr ? {toolDia: vclr.dia, allowance: vclr.allowance || 0} : null, floorStep: tp.vcStep > 0 ? tp.vcStep : 0});
    tp.moves = vr.moves; tp.vcDepth = vr.depth || 0; tp.vcFlat = !!vr.flatCapped;
    // the floor its clearing pocket's cutter couldn't get to, which it flattens: how much, in mm2 (0: none)
    tp.vcFloor = vclr && vr.floorArea > 0 ? +vr.floorArea.toFixed(2) : 0;
    var widest = 2 * tpVBit(tp).reach(vr.depth || 0);       // the bit's width at the deepest it goes
    tp.warning = vr.warning && !vr.moves.length ? vr.warning : null;
    tp.vcNote = vr.moves.length ? {depth: vr.depth, widest: widest, flat: vr.flatCapped, passes: vr.passes, outlines: vr.paths} : null;
    // the cone at the surface is as wide as the widest part carved: a bit narrower than that can't do it
    // (carving through the material is checked for every toolpath, in tpGenerate)
    if (vr.moves.length && tp.dia > 0 && widest > tp.dia + 0.01)
      tp.warning = 'the carving is ' + fmtDisp(widest) + ' ' + unitTag() + ' across at its widest, more than this bit\u2019s ' + fmtDisp(tp.dia) + ' ' + unitTag() + ': set a max depth, or use a larger bit';
    tp.sig = tpSignature(tp.ents) + tpStockSig(tp);
    return tp;
  }
  if (tp.side === 'chamfer'){
    var cz = tpSurface(), cm = [], cd = tpChamferDepth(tp), tanH = Math.tan((tp.vAngle || 90) / 2 * Math.PI / 180);
    var cmode = tp.chamMode || 'edge';
    tpOrderLoops(tpOutlinesById(tp.ents)).forEach(function (o) {
      if (cmode === 'edge'){
        var cr = Cam.profile({outline: o.loop, side: 'on', toolDia: tp.dia, depth: cd, passDepth: tp.step, z0: cz,
                              safeZ: cz + (tp.safeZ || 6), feed: tp.feed, plunge: tp.plunge || Math.round(tp.feed / 2),
                              climb: tp.climb !== false, ramp: {length: tp.rampLen || Math.max(4, cd * 3), slow: !!tp.rampSlow}});
        cr.moves.forEach(function (m) { cm.push(m); });
        return;
      }
      // the line is the bevel's top edge: each pass runs the tip in from the line by exactly the
      // width the cone reaches at that pass's depth, so the finished bevel meets the line
      var np = Math.max(1, Math.ceil(cd / tp.step));
      for (var pk = 1; pk <= np; pk++){
        var zk = Math.min(cd, tp.step * pk), off = zk * tanH;
        var loops = Geom.offsetLoop(o.loop, cmode === 'in' ? -off : off, {tol: 0.005});
        loops.forEach(function (lp) {
          var cr2 = Cam.profile({outline: lp, side: 'on', toolDia: tp.dia, depth: zk, passDepth: zk, z0: cz,
                                 safeZ: cz + (tp.safeZ || 6), feed: tp.feed, plunge: tp.plunge || Math.round(tp.feed / 2),
                                 climb: tp.climb !== false, ramp: {length: tp.rampLen || Math.max(4, zk * 3), slow: !!tp.rampSlow}});
          cr2.moves.forEach(function (m) { cm.push(m); });
        });
      }
    });
    tp.moves = tpHops(tp, cm);                            // a lower lift inside a part, if it's set (toolpath-hops.js)
    var reach = tp.dia / 2;                               // the widest bevel the bit's cone can make
    tp.warning = !cm.length ? 'nothing to chamfer: pick closed shapes'
               : (tp.chamW > reach + 1e-6 ? 'the bevel is wider than this bit can cut (' + fmtDisp(reach) + ' ' + unitTag() + ' at most)' : null);
    tp.sig = tpSignature(tp.ents) + tpStockSig(tp);
    return tp;
  }
  if (tp.side === 'drill'){
    var holes = tpDrillPoints(tp.ents);
    var z0d = tpSurface();
    var dr = Cam.drill({points: holes.map(function (h) { return h.p; }), depth: tpDepth(tp), z0: z0d,
                        peck: tp.peck || 0, feed: tp.plunge || tp.feed, safeZ: z0d + (tp.safeZ || 6), retract: 1});
    tp.moves = tpHops(tp, dr.moves);
    tp.holes = holes.map(function (h) { return h.p; });
    tp.warning = holes.length ? null : 'nothing to drill: pick circles or closed shapes';
    tp.sig = tpSignature(tp.ents) + tpStockSig(tp);
    return tp;
  }
  var loops = tpOutlinesById(tp.ents), nth = {};
  loops.forEach(function (o) { o.n = nth[o.id] = (nth[o.id] === undefined ? -1 : nth[o.id]) + 1; });   // which of its shape's outlines
  loops = tpOrderLoops(loops);
  var moves = [], warn = null;
  if (tp.tabsOn === undefined) tp.tabsOn = tp.tabCount > 0;         // older toolpaths
  tpEnsureTabs(tp);
  tpTabsPlace(tp);
  var starts = tpStartLoops(tp, loops), tabsNow = tp.tabsOn && tp.tabPts ? tpTabsByOutline(tp) : null;
  loops.forEach(function (o, li) {
    var pts = tabsNow && tabsNow[o.id] ? tabsNow[o.id].cut[o.n] : null;
    var res = Cam.profile({
      outline: o.loop, side: tp.side, toolDia: tp.dia, depth: tpDepth(tp), passDepth: tp.step, z0: tpSurface(),
      stepFinal: tp.allowance || 0, finishPass: !!tp.finishPass,
      lead: tp.leadType && tp.leadType !== 'none' ? {type: tp.leadType, size: tp.leadSize > 0 ? tp.leadSize : tp.dia} : null,
      feed: tp.feed, plunge: tp.plunge || Math.round(tp.feed / 2), climb: tp.climb !== false, safeZ: tpSurface() + (tp.safeZ || 6),
      tabs: tp.tabsOn && pts && pts.length ? {length: tp.tabLen || 4, thickness: tpTabHeight(tp), shape: tp.tabStyle === '3d' ? '3d' : 'flat', at: pts} : null,
      ramp: {length: tpRamp(tp), slow: !!tp.rampSlow},
      startAt: starts[li] || null
    });
    if (res.warning) warn = res.warning;
    res.moves.forEach(function (m) { moves.push(m); });
  });
  tp.moves = tpHops(tp, moves);
  var bunched = tpTabsBunched(tp);
  tp.warning = !loops.length ? 'nothing to cut: pick closed shapes' : bunched && warn ? bunched + '. Also: ' + warn : bunched || warn;
  tp.sig = tpSignature(tp.ents) + tpStockSig(tp);
  return tp;
}
// A toolpath's outlines in the order to cut them: a short way round them from X0 Y0 (Cam.routeOrder), each one inside
// another cut before it, so a part isn't freed before its holes and slots are cut. They used to go in the order they
// were picked in: 5.1 m between the chamfers of Clint's 90 arm-insert holes, where 1.9 m will do (2026-10-23).
function tpOrderLoops(loops){
  if (loops.length < 2) return loops;
  var box = loops.map(function (o) {
    var b = {x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity};
    o.loop.forEach(function (q) { b.x0 = Math.min(b.x0, q[0]); b.y0 = Math.min(b.y0, q[1]); b.x1 = Math.max(b.x1, q[0]); b.y1 = Math.max(b.y1, q[1]); });
    return b;
  });
  var mid = box.map(function (b) { return [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2]; });
  var before = loops.map(function (o, i) {                // the outlines inside outline i
    var bi = box[i], ins = [];
    loops.forEach(function (p, j) {
      var bj = box[j];
      if (j === i || bj.x0 < bi.x0 || bj.y0 < bi.y0 || bj.x1 > bi.x1 || bj.y1 > bi.y1) return;
      if ((bj.x1 - bj.x0) * (bj.y1 - bj.y0) >= (bi.x1 - bi.x0) * (bi.y1 - bi.y0)) return;   // the same size: not inside
      if (Geom.pointInLoop(p.loop[0][0], p.loop[0][1], o.loop)) ins.push(j);
    });
    return ins;
  });
  return Cam.routeOrder(mid, [0, 0], before).map(function (k) { return loops[k]; });
}
// Where each outline's cut starts, if one was chosen (tp.startPts: a point on a shape's outline, by the shape's
// id). A shape with several outlines (text, a shape with holes) starts there only on the outline nearest it.
function tpStartLoops(tp, loops){
  var out = [];
  if (!tp.startPts) return out;
  var startsNow = tpStartsNow(tp);
  var near = {};                                          // for each shape: its outline nearest its start point
  loops.forEach(function (o, li) {
    var p = startsNow[o.id]; if (!p) return;
    var d = Infinity, n = o.loop.length;
    for (var k = 0; k < n; k++){
      var a = o.loop[k], b = o.loop[(k + 1) % n], q = Geom.closestOnSeg(p[0], p[1], a[0], a[1], b[0], b[1]);
      d = Math.min(d, Math.hypot(q[0] - p[0], q[1] - p[1]));
    }
    if (!near[o.id] || d < near[o.id].d) near[o.id] = {d: d, li: li};
  });
  Object.keys(near).forEach(function (id) { out[near[id].li] = startsNow[id]; });
  return out;
}
function tpStale(tp){ return tp.sig !== tpSignature(tp.ents) + tpStockSig(tp); }
// Depth is measured down from the top of the material. "Through" means the thickness plus a
// little extra, so the part comes free. Where Z zero is decides where the top of the material
// is in machine terms: at zero, or at the thickness when zero is the spoilboard.
// A tab's thickness is the material it leaves. The CAM engine measures it up from the bottom of the cut, so
// when a cut goes below the material (a through cut's overcut into the spoilboard, or a depth typed deeper
// than the material), the part below the material is added: otherwise a 0.5 mm tab on a through cut with the
// usual 0.2 mm overcut left only 0.3 mm of material.
function tpTabHeight(tp){
  var thk = tp.tabThk || 0.5, t = DOC.stock && DOC.stock.t > 0 ? DOC.stock.t : 0;
  return thk + (t > 0 ? Math.max(0, tpDepth(tp) - t) : 0);
}
// The bit a V-carve or chamfer uses, as the engine knows it: its cone, and its flat tip or (a tapered ball nose) the
// ball its cone ends in.
function tpVBit(tp){ return Cam.vbitShape({angle: tp.vAngle || 60, tip: tp.vBall ? 0 : tp.vTip || 0, tipR: tp.vBall ? tp.vTipR || 0 : 0}); }
// How far in from the walls a capped V-carve's flat floor starts, so its clearing pocket stops just there: where
// the bit, at the floor, meets the walls, less what its tip flattens either side of its centre. (A flat tip: the
// depth below the start x tan(half angle), as before. A ball: where its side meets the walls, all of it.)
function tpVFloorEdge(tp){
  var b = tpVBit(tp);
  return Math.max(0, b.reach(Math.max(0, (tp.vcMax || 0) - (tp.vcStart > 0 ? tp.vcStart : 0))) - b.floorReach);
}
// The pocket that clears the flat floor for a V-carve (the one whose clearFor names it), or null. It's looked for
// among the drawing's toolpaths, and any being made that aren't among them yet (tpClearingOf.also, set by whoever
// is making them). Knowing it, the V-carve flattens the floor that pocket's cutter can't get to.
function tpClearingOf(tp){
  if (!tp || tp.side !== 'vcarve' || !(tp.vcMax > 0)) return null;
  var c = tpList().concat(tpClearingOf.also || []).filter(function (x) { return x.side === 'pocket' && x.clearFor === tp.id; })[0];
  return c && c.dia > 0 ? c : null;
}
// A pocket that cleans up after a larger bit's pocket (tp.restFrom): that pocket, if it can be cleaned up
// after (it's a pocket, on the same shapes, with a larger bit, and not itself a clean-up), or null.
function tpRestSource(tp){
  if (!tp || tp.side !== 'pocket' || !tp.restFrom) return null;
  var b = tpList().filter(function (x) { return x.id === tp.restFrom; })[0];
  if (!b || b.side !== 'pocket' || b.restFrom || !(b.dia > tp.dia)) return null;
  var same = function (a, c) { return a.slice().sort().join('|') === c.slice().sort().join('|'); };
  return same(b.ents, tp.ents) ? b : null;
}
// Why a clean-up can't follow its larger bit's pocket, in words, or '' if it can.
function tpRestProblem(tp){
  if (!tp || tp.side !== 'pocket' || !tp.restFrom) return '';
  var b = tpList().filter(function (x) { return x.id === tp.restFrom; })[0];
  if (!b || b.side !== 'pocket') return 'the larger bit\u2019s pocket it cleaned up after is gone, so this clears the whole pocket';
  if (b.restFrom) return '\u201c' + b.name + '\u201d is a clean-up itself, so this clears the whole pocket';
  if (!(b.dia > tp.dia)) return '\u201c' + b.name + '\u201d doesn\u2019t use a larger bit than this, so this clears the whole pocket';
  if (!tpRestSource(tp)) return '\u201c' + b.name + '\u201d is on different shapes, so this clears the whole pocket';
  return '';
}
// Worth saying about a working clean-up: its larger bit's pocket left out, or cut after it.
function tpRestNote(tp){
  var b = tpRestSource(tp);
  if (!b) return '';
  var list = tpList();
  if (b.exclude) return '\u201c' + b.name + '\u201d is unticked, so it won\u2019t be cut: this only cleans up after it';
  if (list.indexOf(tp) >= 0 && list.indexOf(b) > list.indexOf(tp)) return 'this runs before \u201c' + b.name + '\u201d: drag it below, so the larger bit goes first';
  return '';
}
function tpDepth(tp){
  var rs = tpRestSource(tp);
  if (rs) return tpDepth(rs);                           // a clean-up goes as deep as the pocket it follows
  if (tp.side === 'chamfer') return tpChamferDepth(tp);
  if (tp.side === 'vcarve') return tp.vcDepth || 0;
  if (tp.through) return (DOC.stock.t || 0) + (tp.over === undefined ? 0.2 : tp.over);
  return tp.depth > 0 ? tp.depth : 0;
}
// A V-bit's sides slope at half its included angle. With the tip running along the edge, the
// bevel on the top face is (tip depth) x tan(half angle) wide, so the depth follows from the
// width wanted: a 1.155 mm bevel with a 60 degree bit puts the tip 2 mm down.
function tpChamferDepth(tp){
  var half = (tp.vAngle || 90) / 2 * Math.PI / 180;
  return (tp.chamW || 1) / Math.tan(half);
}
function tpSurface(){ return DOC.stock.zero === 'bottom' ? (DOC.stock.t || 0) : 0; }
function tpStockSig(tp){                              // what makes a through-cut (or a clean-up, or a V-carve with a clearing pocket) out of date
  var rs = tpRestSource(tp), vc = tp.side === 'vcarve' ? tpClearingOf(tp) : null;
  // With Z zero at the bottom, the top of the material (where every toolpath starts) is the thickness: all of them follow it
  return '|' + (tp.through ? 'thr' + (DOC.stock.t || 0) : '') + '|z' + (DOC.stock.zero || 'top') + (DOC.stock.zero === 'bottom' ? (DOC.stock.t || 0) : '') +
         (tp.restFrom ? '|r' + (rs ? [rs.id, rs.dia, tpDepth(rs), rs.allowance || 0, !!rs.finishPass, tpStockSig(rs)].join(',') : 'none:' + tpRestProblem(tp)) : '') +
         (vc ? '|c' + [vc.id, vc.dia, vc.allowance || 0].join(',') : '') + tpHopSig(tp);
}

