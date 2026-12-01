/* ---------------- tabs and start points stay with their shapes ----------------
   A tab is placed at a point on a shape's outline (tp.tabPts), and so is the point a cut starts at (tp.startPts).
   Beside each is kept where on the outline that point was (tp.tabAt, tp.startAt): which of the shape's outlines,
   which of its edges, how far along the edge, and how far round the whole outline. Where a tab is NOW is worked
   out from that and the shape as it is now, whenever it's needed, so whatever moved the shape (a drag, Align, a
   dimension, a parameter, a step changed on the History bar) its tabs are still where they were on it.

   They used to be points on the sheet, and the cut took the nearest point on the outline to each: tabs slid along a
   shape that moved, and all came to one corner of a shape moved well away, which could let the part loose
   (found 2026-12-01, from Clint's letter Q).

   A place is [x, y, outline, edge, along, round, edges]. x, y is the point it's for: a point that has no place, or
   another point's, is given one on the outline as it is then (a drawing saved before this; a tab just clicked). */
var TAB_ON = 0.01;                                        // mm: a point this near an outline is on it

// The nearest place to a point on these outlines (a shape's: loops), or null
function tabPlaceOf(pt, loops){
  var best = null;
  loops.forEach(function (loop, l) {
    var n = loop.length;
    for (var k = 0; k < n; k++){
      var a = loop[k], b = loop[(k + 1) % n], q = Geom.closestOnSeg(pt[0], pt[1], a[0], a[1], b[0], b[1]);
      var d = Math.hypot(q[0] - pt[0], q[1] - pt[1]);
      if (!best || d < best.d - 1e-12) best = {d: d, l: l, k: k, q: q};
    }
  });
  if (!best) return null;
  var lp = loops[best.l], A = lp[best.k], B = lp[(best.k + 1) % lp.length], len = Math.hypot(B[0] - A[0], B[1] - A[1]);
  var t = len > 0 ? Math.min(1, Math.hypot(best.q[0] - A[0], best.q[1] - A[1]) / len) : 0, run = 0, all = 0;
  for (var i = 0; i < lp.length; i++){
    var s = Math.hypot(lp[(i + 1) % lp.length][0] - lp[i][0], lp[(i + 1) % lp.length][1] - lp[i][1]);
    if (i < best.k) run += s;
    all += s;
  }
  return {at: [pt[0], pt[1], best.l, best.k, t, all > 0 ? (run + t * len) / all : 0, lp.length], d: best.d, q: best.q, s: run + t * len, L: all};
}
// Where that place is on the outlines as they are now. An outline with as many edges as it had: the same distance
// along the same edge. One with more or fewer (a circle resized, a corner filleted): where it was, if that's still
// on the outline, or as far round it.
function tabPointNow(at, loops){
  var lp = loops[at[2]];
  if (!lp) return [at[0], at[1]];
  var n = lp.length;
  if (n === at[6]){
    var a = lp[at[3]], b = lp[(at[3] + 1) % n];
    var p = [a[0] + (b[0] - a[0]) * at[4], a[1] + (b[1] - a[1]) * at[4]];
    return Math.hypot(p[0] - at[0], p[1] - at[1]) < 1e-9 ? [at[0], at[1]] : p;      // not moved: exactly where it was put
  }
  var here = tabPlaceOf([at[0], at[1]], [lp]);
  if (here && here.d <= TAB_ON) return [at[0], at[1]];
  var all = 0;
  for (var i = 0; i < n; i++) all += Math.hypot(lp[(i + 1) % n][0] - lp[i][0], lp[(i + 1) % n][1] - lp[i][1]);
  var r = Cam.pointAt(lp, all * at[5]);
  return [r[0], r[1]];
}
// The shapes' outlines, by shape. Drawing asks for them every frame, so the last few are kept until a shape changes.
// (None found isn't kept: text has no outlines until its font has loaded.)
var TAB_LOOPS = {}, TAB_LOOPS_KEYS = [];
// Every toolpath's tabs given their places, when a drawing is opened. One saved before tabs stayed with their shapes can
// have tabs well off them: they're cut at the nearest points, as they always were, so say which to look at.
function tpTabsPlaceAll(){
  var slid = (DOC.toolpaths || []).filter(function (tp) { return tpTabsPlace(tp) > 1; }).map(function (tp) { return '“' + tp.name + '”'; });
  if (slid.length) toast('warn', 'Check the tabs on ' + (slid.length === 1 ? slid[0] : slid.length + ' toolpaths'),
    (slid.length === 1 ? 'Its' : slid.join(', ') + ': their') + ' shapes were moved after the tabs were placed, in an earlier version, so the tabs aren’t where you put them. ' +
    'Edit the toolpath, press Clear, then add its tabs again.');
  return slid;
}
function tabLoops(ents){
  var key = ents.join(',') + ' # ' + tpSignature(ents), by = TAB_LOOPS[key];
  if (by) return by;
  by = {};
  tpOutlinesById(ents, true).forEach(function (o) { (by[o.id] || (by[o.id] = [])).push(o.loop); });
  if (ents.every(function (id) { return by[id]; })){
    TAB_LOOPS[key] = by; TAB_LOOPS_KEYS.push(key);
    if (TAB_LOOPS_KEYS.length > 40) delete TAB_LOOPS[TAB_LOOPS_KEYS.shift()];
  }
  return by;
}
// Give every tab and start point that has no place one, on the shapes as they are now. The toolpath's own lists are
// left alone, and the places are new objects: a copy of a toolpath doesn't share them. Returns how far from its shape the
// furthest tab given a place was, in mm: more than a little, and the shape was moved after the tab was placed.
function tpTabsPlace(tp){
  if (!camReady() || !tp || !tp.ents || !(tp.tabPts || tp.startPts)) return 0;
  var by = null, far = 0;
  function loopsOf(id){ if (!by) by = tabLoops(tp.ents); return by[id]; }
  function place(pt, at, id){
    if (at && at[0] === pt[0] && at[1] === pt[1]) return at;
    var loops = loopsOf(id), p = loops ? tabPlaceOf(pt, loops) : null;
    if (p && p.d > far) far = p.d;
    return p ? p.at : null;
  }
  var any = {tabs: false, starts: false}, tabs = {}, starts = {};
  Object.keys(tp.tabPts || {}).forEach(function (id) {
    var list = tp.tabPts[id], old = (tp.tabAt && tp.tabAt[id]) || [];
    if (!list || !list.length) return;
    any.tabs = true;
    tabs[id] = list.map(function (pt) {
      var mine = old.filter(function (a) { return a && a[0] === pt[0] && a[1] === pt[1]; })[0];
      return place(pt, mine, id);
    });
  });
  Object.keys(tp.startPts || {}).forEach(function (id) {
    if (!tp.startPts[id]) return;
    any.starts = true;
    starts[id] = place(tp.startPts[id], tp.startAt && tp.startAt[id], id);
  });
  if (any.tabs) tp.tabAt = tabs; else delete tp.tabAt;
  if (any.starts) tp.startAt = starts; else delete tp.startAt;
  return tp.tabsOn && any.tabs ? far : 0;
}
// Where the tabs, and the start points, are now: {id: [[x, y], ...]} and {id: [x, y]}
function tpTabsNow(tp){
  var out = {}, by = tp.tabAt && camReady() ? tabLoops(tp.ents) : null;
  Object.keys(tp.tabPts || {}).forEach(function (id) {
    var at = (tp.tabAt && tp.tabAt[id]) || [];
    out[id] = (tp.tabPts[id] || []).map(function (pt) {
      var a = at.filter(function (q) { return q && q[0] === pt[0] && q[1] === pt[1]; })[0];
      return a && by && by[id] ? tabPointNow(a, by[id]) : [pt[0], pt[1]];
    });
  });
  return out;
}
function tpStartsNow(tp){
  var out = {}, by = tp.startAt && camReady() ? tabLoops(tp.ents) : null;
  Object.keys(tp.startPts || {}).forEach(function (id) {
    var pt = tp.startPts[id], a = tp.startAt && tp.startAt[id];
    if (pt) out[id] = a && by && by[id] && a[0] === pt[0] && a[1] === pt[1] ? tabPointNow(a, by[id]) : [pt[0], pt[1]];
  });
  return out;
}
// The tabs to cut on each of a shape's outlines, by shape: {cut: a list for each outline, bare: how many outlines have
// none of their own}. A group's or text's outlines are one shape to a toolpath, and each outline gets only the tabs
// placed on it. (Every outline used to get them all, each at its nearest point: stray tabs crowded at its corners.)
// An outline with none of its own still gets them all, as before: a stray tab holds, no tab doesn't. Its card says so.
function tpTabsByOutline(tp){
  var by = tabLoops(tp.ents), now = tpTabsNow(tp), out = {};
  Object.keys(now).forEach(function (id) {
    var loops = by[id];
    if (!loops || !now[id].length) return;
    var own = loops.map(function () { return []; });
    now[id].forEach(function (pt) { var p = tabPlaceOf(pt, loops); if (p) own[p.at[2]].push(pt); });
    var bare = 0;
    out[id] = {cut: own.map(function (list) { if (list.length) return list; bare++; return now[id]; })};
    out[id].bare = bare;
  });
  return out;
}
/* A rectangle given a quarter turn, or mirrored, is still a rectangle, and a circle always a circle: nothing in the
   shape says it was turned, so its tabs would stay on the same side of the sheet. One whose tabs or start point were
   placed keeps that: e.turn = [a, d]. A rectangle's corner k (from the bottom left, anticlockwise) is now where corner
   a + d*k would be; a circle's point at angle t is now at a + d*t. d is -1 once mirrored. */
function tabTurnWanted(e){
  if (!e || !e._id) return false;
  return (DOC.toolpaths || []).some(function (tp) {
    return tp.ents && tp.ents.indexOf(e._id) >= 0 && !!((tp.tabPts && tp.tabPts[e._id] && tp.tabPts[e._id].length) || (tp.startPts && tp.startPts[e._id]));
  });
}
function tabTurnSet(e, a, d){
  if (e.t === 'rect') a = ((Math.round(a) % 4) + 4) % 4;
  else { a = a % (2 * Math.PI); if (Math.abs(a) < 1e-12) a = 0; }
  if (a === 0 && d === 1) delete e.turn; else e.turn = [a, d];
}
function tabTurnRotate(e, ang, marked){
  if (!(e.t === 'rect' || e.t === 'circle') || !(marked || e.turn)) return;
  var t = e.turn || [0, 1];
  if (e.t === 'circle'){ tabTurnSet(e, t[0] + ang, t[1]); return; }
  var q = ang / (Math.PI / 2);
  if (Math.abs(Math.sin(ang)) < 1e-9 || Math.abs(Math.cos(ang)) < 1e-9) tabTurnSet(e, t[0] + Math.round(q), t[1]);   // any other angle: it becomes an outline
}
function tabTurnMirror(e, ux, uy, marked){
  if (!(e.t === 'rect' || e.t === 'circle') || !(marked || e.turn)) return;
  var t = e.turn || [0, 1];
  if (e.t === 'circle') tabTurnSet(e, 2 * Math.atan2(uy, ux) - t[0], -t[1]);
  else if (Math.abs(ux) < 1e-9) tabTurnSet(e, 1 - t[0], -t[1]);
  else if (Math.abs(uy) < 1e-9) tabTurnSet(e, 3 - t[0], -t[1]);
}
// A rectangle's corners, the first one first; for one about to become an outline, which then needs no turn of its own
function tabTurnCorners(e){
  var c = tabTurned(e);
  delete e.turn;
  return c;
}
function tabTurned(e){
  var t = e.turn || [0, 1];
  if (e.t === 'circle'){
    return Geom.circlePoints(e.cx, e.cy, e.r, 0.01).map(function (p) {
      var a = t[0] + t[1] * Math.atan2(p[1] - e.cy, p[0] - e.cx);
      return [e.cx + e.r * Math.cos(a), e.cy + e.r * Math.sin(a)];
    });
  }
  var c = [[e.x, e.y], [e.x + e.w, e.y], [e.x + e.w, e.y + e.h], [e.x, e.y + e.h]];
  return [0, 1, 2, 3].map(function (k) { return c[(((t[0] + t[1] * k) % 4) + 4) % 4]; });
}
// For the toolpath editor's working copy: its tabs written down where they are now, so they can be clicked and added to
function tpTabsSettle(tp){
  if (!camReady() || !tp || !tp.ents) return;
  tpTabsPlace(tp);
  if (tp.tabPts) tp.tabPts = tpTabsNow(tp);
  if (tp.startPts) tp.startPts = tpStartsNow(tp);
  tpTabsPlace(tp);
}
// Tabs so close that the wood they leave runs together hold the part like one, and an outline in a group or text with no
// tabs of its own may not be held where it needs to be: say so. null if neither.
function tpTabsBunched(tp){
  if (!tp.tabsOn || !tp.tabPts || tp.type !== 'profile' || !camReady()) return null;
  var by = tabLoops(tp.ents), cut = tpTabsByOutline(tp), len = tp.tabLen || 4, pairs = 0, bare = 0;
  Object.keys(cut).forEach(function (id) {
    if (tp.ents.indexOf(id) < 0) return;
    bare += cut[id].bare;
    cut[id].cut.forEach(function (pts, l) {
      var on = pts.map(function (pt) { return tabPlaceOf(pt, [by[id][l]]); });
      on.forEach(function (a, i) {
        if (on.some(function (b, j) {
          if (j >= i) return false;
          var d = Math.abs(a.s - b.s);
          return Math.min(d, a.L - d) < len - 1e-6;
        })) pairs++;
      });
    });
  });
  var say = [];
  if (bare) say.push(bare === 1 ? 'an outline in a group or text has no tabs of its own' : bare + ' outlines in a group or text have no tabs of their own');
  if (pairs) say.push(pairs === 1 ? 'two tabs run together and hold like one' : 'some tabs run together and hold like one');
  if (!say.length) return null;
  return say.join(', and ') + ': the part could come loose. Edit the toolpath, press Clear, and add its tabs again';
}
