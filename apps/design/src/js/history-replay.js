/* ---------------- history: changing a step, and the steps after it done again ----------------
   As in Fusion's timeline: double-click a step on the History bar, change its numbers (a rectangle's size, an
   offset's distance, a fillet's radius, how far a move went), and every step after it is done again on the drawing
   as it now is. A step that can't be done again (the shape it works on is gone, or was changed in a way it can't
   follow) turns red and is skipped, and is done again if a later change makes it possible.

   How each step is done again:
   - A step with a recipe (step.recipe: {op, ids, ...}) is done again by its tool, on the shapes it names by id, as
     they are now (HIST_OPS). Moves, resizes and rotations, offsets and fillet corners have recipes. An offset's new
     shapes keep the ids they first had, so the steps after it still find them.
   - Any other step is done again from what it changed (step.orig: the drawing before and after it, as first
     recorded): the shapes it added are added, those it removed are removed, and those it changed are given their new
     form, but only if they are still as the step found them. Otherwise it's red: it never guesses.
   A step that only added a shape (a rectangle, a circle, a line or text) can be changed too: its shape's numbers.
   Steps before an opened or new drawing are another drawing's: changing one leaves this drawing as it is. */
var HIST_KEYED = {ents: '_id', toolpaths: 'id'};
var HIST_KEYOF = {ents: new Map(), toolpaths: new Map()};
var HIST_WHY = {
  gone: 'A shape it works on is gone.',
  changed: 'A shape it changes is different now, so it can’t be done the same way.',
  cant: 'It can’t be done on the shapes as they are now.'
};
var HIST_REPLAYING = false;

// The step being recorded now (the last pushUndo) is done again by this recipe. Returns it, to fill in as it goes.
function histRecipe(r){
  if ((typeof DRY !== 'undefined' && DRY) || !UNDO.length) return null;
  UNDO[UNDO.length - 1].recipe = r;
  return r;
}
function histIdsOf(idx){ return idx.map(function (i) { return entId(DOC.ents[i]); }); }
// the shapes' places in the drawing, from their ids; null if any is gone
function histIndexes(ids){
  var at = {};
  DOC.ents.forEach(function (e, i) { if (e && e._id) at[e._id] = i; });
  var out = [];
  for (var k = 0; k < ids.length; k++){ if (at[ids[k]] === undefined) return null; out.push(at[ids[k]]); }
  return out;
}

/* ---- the tools that do their steps again. fields: what can be changed (len: a length in the units shown; deg:
   degrees; text). run: does it to the drawing (DOC), on the shapes idx; true, or why not. */
function histFilletName(kind, r){ return (kind === 'dogbone' ? 'Dog-bone ' : kind === 'tbone' ? 'T-bone ' : 'Fillet ') + histLen(r); }
// a point as a fraction of a box's width and height (the middle of a box with none), and back
function histFrac(b, x, y){
  var w = b.x1 - b.x0, h = b.y1 - b.y0;
  return {fx: w > 1e-9 ? (x - b.x0) / w : 0.5, fy: h > 1e-9 ? (y - b.y0) / h : 0.5};
}
// where a shape was clicked, as a place on its box (so the same place on it when it's bigger or moved), and its id
function histClickAt(i, w){
  var e = i !== null && i !== undefined ? DOC.ents[i] : null, b = e && entBBox(e);
  return b ? {id: entId(e), at: histFrac(b, w.x, w.y)} : null;
}
function histFromFrac(b, f){ return {x: b.x0 + f.fx * (b.x1 - b.x0), y: b.y0 + f.fy * (b.y1 - b.y0)}; }
var HIST_SELBOX_LABEL = {x: 'X', y: 'Y', w: 'Width', h: 'Height', r: 'Angle'};
var HIST_OPS = {
  move: {
    name: function () { return 'Move'; },
    fields: function () { return [{k: 'dx', label: 'Across', kind: 'len'}, {k: 'dy', label: 'Up', kind: 'len'}]; },
    run: function (r, idx) { idx.forEach(function (i) { moveEntity(DOC.ents[i], r.dx, r.dy); }); return true; }
  },
  selbox: {                     // the selection box's X, Y, width, height and angle (selbox.js)
    name: function (r) { return r.field === 'r' ? 'Rotate ' + parseFloat(r.v.toFixed(2)) + '°' : r.field === 'w' || r.field === 'h' ? 'Resize' : 'Move'; },
    fields: function (r) { return [{k: 'v', label: HIST_SELBOX_LABEL[r.field], kind: r.field === 'r' ? 'deg' : 'len', min: r.field === 'w' || r.field === 'h' ? 0 : null}]; },
    run: function (r, idx) { SEL = idx; return selBoxDo(r.field, r.v, {anchor: r.anchor, lock: r.lock}) ? true : HIST_WHY.cant; }
  },
  offset: {
    name: function (r) { return 'Offset ' + histLen(r.dist); },
    fields: function () { return [{k: 'dist', label: 'Distance', kind: 'len', min: 0}]; },
    run: function (r, idx) {
      var was = OFF;
      OFF = {objs: idx, dist: r.dist, flip: r.flip};
      var res = offResults();
      OFF = was;
      if (!res.length) return 'At this distance it makes no shape from the shapes as they are now.';
      res.forEach(function (ne, k) { if (r.out && r.out[k]) ne._id = r.out[k]; DOC.ents.push(ne); });
      return true;
    }
  },
  fillet: {                     // one corner (fillets.js doFillet): by its place in the outline, which must still have as many
    name: function (r) { return histFilletName(r.kind, r.r); },
    fields: function () { return [{k: 'r', label: 'Radius', kind: 'len', min: 0}]; },
    run: function (r, idx) {
      var e = DOC.ents[idx[0]], pe = e.t === 'poly' ? polyToPath(e) : e.t === 'path' ? e : e.t === 'rect' ? rectToPath(e) : null;
      if (!pe) return 'Its shape has no corners now.';
      pe = pathClean(pe);
      if (pe.pts.length !== r.n) return 'Its outline has a different number of corners now, so it can\u2019t tell which one to round.';
      var at = pe.pts[r.vi], keep = UICFG.filletType;
      UICFG.filletType = r.kind;
      var ne = cornerResult({e: e, i: idx[0], vi: r.vi, pe: pe}, r.r, {x: at[0] + r.wx, y: at[1] + r.wy});
      UICFG.filletType = keep;
      if (!ne) return 'That corner can\u2019t be rounded at that radius now.';
      cornerKeep(e, ne);
      DOC.ents.splice(idx[0], 1, ne);
      return true;
    }
  },
  xform: {                      // dragging the selection's handles (tool-manager.js xformApply)
    name: function (r) {
      if (r.kind === 'rot') return 'Rotate ' + parseFloat((+r.ang).toFixed(2)) + '\u00b0';
      return Math.abs(r.sx - r.sy) < 1e-9 ? 'Scale ' + parseFloat((r.sx * 100).toFixed(1)) + '%' : 'Stretch';
    },
    fields: function (r) {
      return r.kind === 'rot' ? [{k: 'ang', label: 'Angle', kind: 'deg'}]
                              : [{k: 'sx', label: 'Across', kind: 'pct', min: 0}, {k: 'sy', label: 'Up', kind: 'pct', min: 0}];
    },
    run: function (r, idx) {
      SEL = idx;
      var b = selBBox();
      if (!b || (!r.at && !r.pt)) return HIST_WHY.cant;
      var o = r.pt ? {x: r.pt.x, y: r.pt.y} : histFromFrac(b, r.at);   // the Rotate panel's point (rotate-panel.js), or a place on the box
      if (r.kind === 'rot') idx.forEach(function (i) { rotateEnt(DOC.ents[i], o.x, o.y, r.ang * Math.PI / 180); });
      else { SCALE_NOTE = null; idx.forEach(function (i) { scaleEnt(DOC.ents[i], o.x, o.y, r.sx, r.sy); }); }
      return true;
    }
  },
  mirror: {
    name: function () { return 'Mirror'; },
    fields: function () { return []; },
    run: function (r, idx) {
      var li = histIndexes([r.line]), e = li && DOC.ents[li[0]];
      if (!e || e.t !== 'line') return 'The line it mirrors about is gone.';
      var vx = e.x2 - e.x1, vy = e.y2 - e.y1, L = Math.hypot(vx, vy);
      if (L < 1e-9) return 'The line it mirrors about has no length now.';
      var made = [];
      idx.forEach(function (i) { var c = cloneEnt(DOC.ents[i]); mirrorEnt(c, e.x1, e.y1, vx / L, vy / L); DOC.ents.push(c); made.push(c); });
      if (r.keep){ histGiveIds(); mirrorLink(made, r.ids, r.line); }       // the copies kept mirrored (mirror-keep.js)
      return true;
    }
  },
  bool: {                       // Weld, Subtract, Intersect (booleans.js)
    name: function (r) { return {weld: 'Weld', subtract: 'Subtract', intersect: 'Intersect'}[r.kind] || 'Combine'; },
    fields: function () { return []; },
    run: function (r, idx) {
      SEL = idx;
      var res = boolApply(r.kind);
      return res.ok ? true : res.title + '.';
    }
  },
  join: {
    name: function () { return 'Join'; },
    fields: function () { return []; },
    run: function (r, idx) { SEL = idx; return doJoin() ? true : 'Its shapes don\u2019t join up now.'; }
  },
  explode: {
    name: function () { return 'Explode'; },
    fields: function () { return []; },
    run: function (r, idx) { SEL = idx; return doExplode() ? true : 'There\u2019s nothing in it to break apart now.'; }
  },
  node: {                       // a point dragged with the Node tool: the same point, by its place in the outline, as far
    name: function (r) { return 'Move point ' + (r.vi + 1); },
    fields: function () { return [{k: 'dx', label: 'Across', kind: 'len'}, {k: 'dy', label: 'Up', kind: 'len'}]; },
    run: function (r, idx) {
      var e = DOC.ents[idx[0]];
      if (!e.pts || (e.t !== 'poly' && e.t !== 'path')) return 'Its shape has no points to move now.';
      if (e.pts.length !== r.n) return 'Its outline has a different number of points now, so it can\u2019t tell which one to move.';
      e.pts[r.vi][0] += r.dx; e.pts[r.vi][1] += r.dy;
      e._tess = null; e._tess2 = null;
      return true;
    }
  },
  trim: {                       // the piece of the shape where it was clicked, between whatever crosses it now
    name: function () { return 'Trim'; },
    fields: function () { return []; },
    run: function (r, idx) {
      var b = entBBox(DOC.ents[idx[0]]);
      return b && doTrim(histFromFrac(b, r.at), idx[0]) ? true : 'Nothing crosses it there now, so there\u2019s no piece to trim.';
    }
  },
  extend: {                     // the end nearer where it was clicked, to whatever it reaches now
    name: function () { return 'Extend'; },
    fields: function () { return []; },
    run: function (r, idx) {
      var b = entBBox(DOC.ents[idx[0]]);
      return b && doExtend(histFromFrac(b, r.at), idx[0]) ? true : 'There\u2019s nothing for it to reach now.';
    }
  },
  array: {                      // the Array tool (tool-typing.js): a row, or copies around a centre
    name: function (r) { return r.copy ? 'Copy' + (r.n > 2 ? ' \u00d7' + (r.n - 1) : '') : 'Array ' + r.n + (r.kind === 'circ' ? ' around' : r.nr > 1 ? ' \u00d7 ' + r.nr : ''); },
    fields: function (r) {
      if (r.copy) return [{k: 'dx', label: 'Across', kind: 'len'}, {k: 'dy', label: 'Up', kind: 'len'}];   // the Copy panel's (copy-panel.js)
      return r.kind === 'circ'
        ? [{k: 'n', label: 'How many', kind: 'count'}, {k: 'step', label: 'Angle between', kind: 'deg'},
           {k: 'cx', label: 'Centre X', kind: 'len'}, {k: 'cy', label: 'Centre Y', kind: 'len'}]
        : [{k: 'n', label: 'How many', kind: 'count'}, {k: 'dx', label: 'Across', kind: 'len'}, {k: 'dy', label: 'Up', kind: 'len'}].concat(r.nr > 1
          ? [{k: 'nr', label: r.rdx ? 'Columns' : 'Rows', kind: 'count'}, {k: r.rdx ? 'rdx' : 'rdy', label: r.rdx ? 'Column spacing' : 'Row spacing', kind: 'len'}] : []);
    },
    run: function (r, idx) { arrayMake(r, idx); return true; }
  },
  nest: {                       // Nest (nesting.js): the parts' copies, spacing, edge margin, rotation, As many as fit
    name: function () { return 'Nest'; },
    fields: function (r) {
      var same = Array.isArray(r.qty) && r.qty.length > 0 && r.qty.every(function (q) { return q === r.qty[0]; });
      return [{k: 'gap', label: 'Spacing', kind: 'len', atLeast: 0}, {k: 'margin', label: 'Edge margin', kind: 'len', atLeast: 0},
              {k: 'rot', label: 'Rotation', kind: 'choice', options: [['any', 'Any angle'], ['90', '90\u00b0 steps'], ['none', 'None']]},
              {k: 'fill', label: 'As many as fit', kind: 'choice', options: [[false, 'No'], [true, 'Yes']]}]
        .concat(same ? [{k: 'each', label: 'Copies of each', kind: 'count', lo: 1}] : []);
    },
    value: function (r, k) { return k === 'each' ? r.qty[0] : r[k]; },
    set: function (r, v) {
      var o = Object.assign({}, r, v);
      if ('each' in v){ o.qty = r.qty.map(function () { return v.each; }); delete o.each; }
      return o;
    },
    run: function (r, idx) { return nestRedo(r, idx); }
  },
  filletAll: {
    name: function (r) { return (r.kind === 'dogbone' ? 'Dog-bone corners ' : r.kind === 'tbone' ? 'T-bone corners ' : 'Fillet corners ') + histLen(r.r); },
    fields: function () { return [{k: 'r', label: 'Radius', kind: 'len', min: 0}]; },
    run: function (r, idx) {
      var P = filletAllPlan(idx, {r: r.r, kind: r.kind, which: r.which});
      if (!P.done) return 'None of its corners can be rounded at that radius now.';
      P.results.forEach(function (x) { DOC.ents[x.i] = x.ne; });
      return true;
    }
  }
};
// A shape a step added: the numbers that can be changed, by kind.
var HIST_SHAPE_FIELDS = {
  rect: [{k: 'x', label: 'X', kind: 'len'}, {k: 'y', label: 'Y', kind: 'len'}, {k: 'w', label: 'Width', kind: 'len', min: 0}, {k: 'h', label: 'Height', kind: 'len', min: 0}],
  circle: [{k: 'cx', label: 'Centre X', kind: 'len'}, {k: 'cy', label: 'Centre Y', kind: 'len'}, {k: 'd', label: 'Diameter', kind: 'len', min: 0}],
  line: [{k: 'x1', label: 'Start X', kind: 'len'}, {k: 'y1', label: 'Start Y', kind: 'len'}, {k: 'x2', label: 'End X', kind: 'len'}, {k: 'y2', label: 'End Y', kind: 'len'}],
  text: [{k: 'str', label: 'Text', kind: 'text'}, {k: 'h', label: 'Height', kind: 'len', min: 0}]
};

/* ---- doing a step again */
// the drawing as a step keeps it, into DOC, to do a step's tool on
function histLoad(p){
  var s = JSON.parse(histJoin(p));
  HIST_KEYS.forEach(function (k) { if (k in s) DOC[k] = s[k]; else delete DOC[k]; });
}
function histKeyOf(j, k){
  var m = HIST_KEYOF[k], id = m.get(j);
  if (id === undefined){ var o = histParse(j); id = (o && typeof o === 'object' && o[HIST_KEYED[k]]) || null; m.set(j, id); }
  return id;
}
function histSame(x, y){
  if (Array.isArray(x) && Array.isArray(y)) return x.length === y.length && x.every(function (j, i) { return j === y[i]; });
  return x === y;
}
// What a step did to a list kept by id (b: before, a: after), done to the list as it is now (c). Throws why not.
function histPatchList(k, b, a, c){
  var key = function (j) { return histKeyOf(j, k); }, ok = true;
  var map = function (list) { var m = new Map(); list.forEach(function (j) { var id = key(j); if (!id || m.has(id)) ok = false; m.set(id, j); }); return m; };
  var B = map(b), A = map(a), C = map(c);
  var whole = function () { if (histSame(c, b)) return a; if (histSame(c, a)) return c; throw HIST_WHY.changed; };
  if (!ok) return whole();                                 // (something without an id: all or nothing)
  var common = function (list, other) { return list.map(key).filter(function (id) { return other.has(id); }).join('\n'); };
  if (common(b, A) !== common(a, B)) return whole();       // it put things in another order: all or nothing
  var drop = {};
  B.forEach(function (j, id) {
    if (A.has(id) || !C.has(id)) return;                    // kept, or gone already
    if (C.get(id) !== j) throw HIST_WHY.changed;
    drop[id] = true;
  });
  var out = c.filter(function (j) { return !drop[key(j)]; });
  A.forEach(function (j, id) {
    if (!B.has(id) || B.get(id) === j) return;
    if (!C.has(id)) throw HIST_WHY.gone;
    var cj = C.get(id);
    if (cj === j) return;
    if (cj !== B.get(id)) throw HIST_WHY.changed;
    out[out.indexOf(cj)] = j;
  });
  var prev = null;                                         // what it added goes after what it followed
  a.forEach(function (j) {
    var id = key(j);
    if (!B.has(id)){
      if (C.has(id)){ if (C.get(id) !== j) throw HIST_WHY.changed; }
      else {
        var at = 0;
        if (prev !== null) for (var q = 0; q < out.length; q++) if (key(out[q]) === prev){ at = q + 1; break; }
        out.splice(at, 0, j);
      }
    }
    if (C.has(id) || !B.has(id)) prev = id;           // (one that's gone isn't there to follow)
  });
  return out;
}
// what a step did (orig), done to the drawing as it is now (c)
function histPatch(o, c){
  return HIST_KEYS.map(function (k, i) {
    var b = o.b[i], a = o.a[i], x = c[i];
    if (histSame(b, a)) return x;
    if (HIST_KEYED[k] && Array.isArray(b) && Array.isArray(a) && Array.isArray(x)) return histPatchList(k, b, a, x);
    if (histSame(x, b)) return a;
    if (histSame(x, a)) return x;
    throw HIST_WHY.changed;
  });
}
function histRun(st, p){
  histLoad(p);
  var idx = histIndexes(st.recipe.ids || []);
  if (!idx) return {why: HIST_WHY.gone};
  // the new shapes get the ids they had the first time, in the same order
  var known = (st.made || st.recipe.out || []).slice(), had = {};
  DOC.ents.forEach(function (e) { if (e && e._id) had[e._id] = true; });
  HIST_IDS_NEXT = known.slice();
  try {
    var ok = HIST_OPS[st.recipe.op].run(st.recipe, idx);
    if (ok === true) histGiveIds();
  } finally { HIST_IDS_NEXT = null; }
  // More than it made the first time (an Array's count raised on the History bar): the extra shapes' new ids are kept
  // with the step too, so done again they get the same ones, and a toolpath or a dimension on one still finds it.
  if (ok === true){
    var isKnown = {}, extra = [];
    known.forEach(function (id) { isKnown[id] = true; });
    DOC.ents.forEach(function (e) { if (e && e._id && !had[e._id] && !isKnown[e._id]) extra.push(e._id); });
    if (extra.length) st.made = known.concat(extra);
  }
  if (ok !== true) return {why: typeof ok === 'string' ? ok : HIST_WHY.cant};
  // shapes it made go on the layer and sheet they went on the first time (not the ones being drawn on now)
  var first = {}, E = HIST_KEYS.indexOf('ents');
  if (st.orig && Array.isArray(st.orig.a[E])) st.orig.a[E].forEach(function (j) { var id = histKeyOf(j, 'ents'); if (id) first[id] = j; });
  DOC.ents.forEach(function (e) {
    if (!e || e.layer !== undefined || !first[e._id]) return;
    var o = histParse(first[e._id]);
    if (o && o.layer !== undefined) e.layer = o.layer;
    if (o && o.sheet !== undefined) e.sheet = o.sheet;
  });
  return {p: histPack()};
}
// Each step from 'from' on keeps what it first did, before any is done again.
function histKeepOrig(L, from){
  for (var i = from; i < L.steps.length; i++) if (!L.steps[i].orig) L.steps[i].orig = {b: L.s[i], a: L.s[i + 1]};
}
// Do the steps from 'from' (up to 'to') again, stopping at another drawing's (the step that opened or started it,
// after L.edited, the step changed). Returns how many couldn't be done (now red).
function histReplay(L, from, to){
  histKeepOrig(L, from);
  var keepSel = SEL, failed = 0, first = L.edited !== undefined ? L.edited : from;
  to = Math.min(to === undefined ? L.steps.length : to, L.steps.length);
  DRY = true; HIST_REPLAYING = true;
  try {
    for (var i = from; i < to && !L.stopped; i++){
      if (i > first && L.steps[i].kind){ L.stopped = true; break; }
      var st = L.steps[i], r;
      try { r = st.recipe && HIST_OPS[st.recipe.op] ? histRun(st, L.s[i]) : {p: histPatch(st.orig, L.s[i])}; }
      catch (e) { r = {why: typeof e === 'string' ? e : HIST_WHY.cant}; }
      if (r.why){ st.failed = r.why; L.s[i + 1] = L.s[i]; failed++; }
      else { delete st.failed; L.s[i + 1] = keepsAfterStep(r.p); }   // shapes kept lined up, put back in line
    }
  } finally { DRY = false; HIST_REPLAYING = false; SEL = keepSel; }
  return failed;
}

/* ---- changing a step */
/* ---- parameters in a step (Design 0.149.0): a length can be typed as a parameter or arithmetic with one (wall,
   bit / 2, material - 3), and the step remembers it (step.exprs: {field: {e, u}}, as toolpaths do). Change the
   parameter (or the material's thickness) and every step using it takes the new value, and the steps after it are
   done again, as when a step is changed by hand (histParamsApply). A plain number unlinks it. */
// A field's value from what's typed (or remembered): {v, expr} or {why}. A length is a measurement, or arithmetic
// with parameters worked out in the units shown; a count, an angle or a percentage is a number, or arithmetic with
// parameters each taken as the number it was typed as (paramTryNumber). With a parameter in it, it's remembered (expr).
var HIST_COUNT_MAX = 500;
function histFieldRead(f, raw){
  raw = String(raw).trim();
  if (f.kind === 'text') return {v: raw};
  if (f.kind === 'choice'){
    for (var c = 0; c < f.options.length; c++) if (String(f.options[c][0]) === raw) return {v: f.options[c][0]};
    return {why: 'choose one from the list.'};
  }
  var v, names = false, r;
  if (f.kind === 'len'){
    v = lenInPlain(raw);
    if (isNaN(v) && raw){ r = paramTry(raw, stockUnits()); if (r.why) return {why: r.why}; v = r.v; names = paramUsesNames(raw); }
  } else {
    if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(raw)) v = parseFloat(raw);
    else if (raw){ r = paramTryNumber(raw); if (r.why) return {why: r.why}; v = r.v; names = paramUsesNames(raw); }
    if (f.kind === 'pct') v = v / 100;
  }
  var bad = histFieldBad(f, v);
  if (bad) return {why: bad};
  return {v: v, expr: names ? {e: raw, u: f.kind === 'len' ? stockUnits() : 'num'} : null};
}
// Why a value can't be used for a field ('' if it can)
function histFieldBad(f, v){
  if (!isFinite(v)) return 'type a number, such as 50 or 12.5, or a parameter.';
  var lo = f.lo !== undefined ? f.lo : 2;
  if (f.kind === 'count' && (Math.abs(v - Math.round(v)) > 1e-9 || v < lo || v > HIST_COUNT_MAX))
    return 'it comes to ' + parseFloat(v.toFixed(4)) + ', and it has to be a whole number from ' + lo + ' to ' + HIST_COUNT_MAX + '.';
  if (f.atLeast !== undefined && v < f.atLeast - 1e-9)
    return 'it comes to ' + (f.kind === 'len' ? fmtDisp(v) + ' ' + unitTag() : parseFloat(v.toFixed(4))) + ', and it has to be ' + f.atLeast + ' or more.';
  if (f.min !== null && f.min !== undefined && !(v > f.min))
    return 'it comes to ' + (f.kind === 'len' ? fmtDisp(v) + ' ' + unitTag() : f.kind === 'pct' ? parseFloat((v * 100).toFixed(3)) + '%' : parseFloat(v.toFixed(4))) + ', and it has to be more than 0.';
  return '';
}
// A remembered expression worked out now: {v} or {why}
function histFieldEval(f, x){
  var r = x.u === 'num' ? paramTryNumber(x.e) : paramTry(x.e, x.u);
  if (r.why) return r;
  var v = f.kind === 'pct' ? r.v / 100 : r.v, bad = histFieldBad(f, v);
  return bad ? {why: bad.charAt(0).toUpperCase() + bad.slice(1)} : {v: f.kind === 'count' ? Math.round(v) : v};
}
// The fields of step i that use parameters, worked out now: {values (all its fields), changed, why: [...]}
function histStepParams(L, i, info){
  var st = L.steps[i], vals = {}, changed = false, why = [];
  info.fields.forEach(function (f) {
    var x = st.exprs && st.exprs[f.k];
    vals[f.k] = f.value;
    if (!x) return;
    var r = histFieldEval(f, x);
    if (r.why){ why.push(info.title + ', ' + f.label + ' (' + x.e + '): ' + r.why); return; }
    vals[f.k] = r.v;
    if (Math.abs(r.v - f.value) > 1e-9) changed = true;
  });
  return {values: vals, changed: changed, why: why};
}
// Steps of this drawing that use parameters (not another drawing's, before it was opened or started)
function histParamSteps(L){
  var first = 0, out = [];
  for (var k = L.n - 1; k >= 0; k--) if (L.steps[k].kind){ first = k + 1; break; }
  for (var i = first; i < L.steps.length; i++){
    if (L.steps[i].kind) break;
    if (L.steps[i].exprs && Object.keys(L.steps[i].exprs).length) out.push(i);
  }
  return out;
}
// After parameters or the material change: steps using them take the new values and the steps after them are done
// again. before: histLineCopy() from before the change, so Undo takes it all back at once. opts.sync: no Working
// panel of its own (already up). Returns {changed, failed, why}, or a promise of it when done in parts.
function histParamsApply(before, opts){
  opts = opts || {};
  var none = {changed: 0, failed: 0, why: []};
  if (typeof histLine !== 'function' || !histParamSteps(histLine()).length) return none;
  histFresh();
  var L = histLine(), edits = [], why = [];
  histParamSteps(L).forEach(function (i) {
    var info = histEditInfo(L, i);
    if (!info) return;
    var r = histStepParams(L, i, info);
    why = why.concat(r.why);
    if (r.changed) edits.push({i: i, info: info, values: r.values});
  });
  if (!edits.length) return {changed: 0, failed: 0, why: why};
  histKeepOrig(L, edits[0].i);
  edits.forEach(function (ed) { ed.info.change(L.steps[ed.i], ed.values); });
  L.edited = edits[0].i;
  var finish = function (failed) {
    histSetLine(L); SEL = []; draw(); persist(); histChanged();
    if (before){
      HIST_EDITS.push({before: before, after: histLineCopy(), name: 'the parameters', seq: ++HIST_SEQ});
      if (HIST_EDITS.length > HIST_EDITS_MAX) HIST_EDITS.shift();
      HIST_EDITS_UNDONE = [];
    }
    return {changed: edits.length, failed: failed, why: why};
  };
  var from = edits[0].i;
  if (opts.sync || L.steps.length - from <= HIST_BUSY_STEPS || typeof busyRun !== 'function') return finish(histReplay(L, from));
  var failed = 0, parts = [];
  for (var a = from; a < L.steps.length; a += HIST_BUSY_PART) (function (a) {
    parts.push({label: 'Steps ' + (a + 1) + ' to ' + Math.min(a + HIST_BUSY_PART, L.steps.length) + ' of ' + L.steps.length,
                fn: function () { failed += histReplay(L, a, a + HIST_BUSY_PART); }});
  })(a);
  return busyRun('Doing the steps that use it again…', parts).then(function () { return finish(failed); });
}
// What it did, said: the steps that couldn't be done, and the parameters that couldn't be worked out
function histParamsSay(r){
  if (!r) return;
  if (r.failed > 0) toast('warn', r.failed + (r.failed === 1 ? ' step couldn’t be done again' : ' steps couldn’t be done again'),
                          'They’re red on the History bar, and skipped. Hover over a red step to see why.');
  if (r.why && r.why.length) toast('err', 'A step’s parameters can’t be worked out', r.why.slice(0, 3).join(' ') + ' It keeps its last value.');
}

// What step i lets you change: {title, fields: [{k, label, kind, min, value, expr}], change(step, values)}, or null.
function histEditInfo(L, i){
  var st = L.steps[i];
  if (!st || st.kind) return null;
  if (st.recipe && HIST_OPS[st.recipe.op]){
    var op = HIST_OPS[st.recipe.op];
    if (!op.fields(st.recipe).length) return null;
    return {title: st.name || op.name(st.recipe),
            fields: op.fields(st.recipe).map(function (f) { return Object.assign({value: op.value ? op.value(st.recipe, f.k) : st.recipe[f.k], expr: st.exprs && st.exprs[f.k]}, f); }),
            change: function (s, v) {
              var r = op.set ? op.set(s.recipe, v) : Object.assign({}, s.recipe, v);
              s.recipe = r; s.name = op.name(r);
            }};
  }
  // a step that only added one shape: that shape's numbers
  var o = st.orig || {b: L.s[i], a: L.s[i + 1]}, E = HIST_KEYS.indexOf('ents');
  for (var k = 0; k < HIST_KEYS.length; k++) if (k !== E && !histSame(o.b[k], o.a[k])) return null;
  if (!Array.isArray(o.b[E]) || !Array.isArray(o.a[E])) return null;
  var d = histListDiff(o.b[E], o.a[E]);
  if (d.added.length !== 1 || d.removed.length) return null;
  var shape = histParse(d.added[0]), fields = shape && HIST_SHAPE_FIELDS[shape.t];
  if (!fields) return null;
  var piece = d.added[0];
  return {title: st.name || histShapeName(shape),
          fields: fields.map(function (f) { return Object.assign({value: f.k === 'd' ? shape.r * 2 : shape[f.k], expr: st.exprs && st.exprs[f.k]}, f); }),
          change: function (s, v) {
            var e = histParse(piece);
            for (var f in v){ if (f === 'd') e.r = v.d / 2; else e[f] = v[f]; }
            var j = histPiece(JSON.stringify(e)), a = o.a.slice();
            a[E] = o.a[E].map(function (x) { return x === piece ? j : x; });
            s.orig = {b: o.b, a: a};
          }};
}
/* ---- taking back a change to a step: the whole line of steps as it was before it (HIST_EDITS), and as it was
   after it, to put it back (HIST_EDITS_UNDONE). A copy of the line is cheap: its drawings are shared pieces. The
   last 30 changes. HIST_SEQ orders them among the steps, so that Undo takes back whichever came last. */
var HIST_EDITS = [], HIST_EDITS_UNDONE = [], HIST_SEQ = 0, HIST_EDITS_MAX = 30;
function histEntryCopy(e){ var o = {}; for (var k in e) o[k] = e[k]; return o; }
function histLineCopy(){
  var cur = histPack();
  histMadeFlush();
  return {undo: UNDO.map(histEntryCopy), redo: REDO.map(histEntryCopy), cur: cur, stale: HIST_STALE_FROM};
}
function histLinePut(c){
  UNDO = c.undo.map(histEntryCopy); REDO = c.redo.map(histEntryCopy); HIST_STALE_FROM = c.stale === undefined ? null : c.stale;
  docRestore(histJoin(c.cur)); SEL = []; draw(); persist(); histChanged();
}
function histEditUndo(){
  var ed = HIST_EDITS.pop();
  if (!ed) return;
  histLinePut(ed.before);
  HIST_EDITS_UNDONE.push(ed);
  toast('info', 'Took back the change to \u201c' + ed.name + '\u201d', 'The steps after it are as they were before it. Redo (Ctrl+Y) puts the change back.');
}
function histEditRedo(){
  var ed = HIST_EDITS_UNDONE.pop();
  if (!ed) return;
  histLinePut(ed.after);
  ed.seq = ++HIST_SEQ;
  HIST_EDITS.push(ed);
  toast('info', 'Put back the change to \u201c' + ed.name + '\u201d', '');
}
// pieces let go of (histSweep): the copies' drawings too
function histSweepEdits(re){
  var fix = function (c) {
    c.cur = re(c.cur);
    c.undo.concat(c.redo).forEach(function (e) { e.p = re(e.p); if (e.orig) e.orig = {b: re(e.orig.b), a: re(e.orig.a)}; });
  };
  HIST_EDITS.concat(HIST_EDITS_UNDONE).forEach(function (ed) { fix(ed.before); fix(ed.after); });
}

// Change step i (values: {field: value}), and do the steps after it again. Returns how many turned red; or, when
// there are more than HIST_BUSY_STEPS to do again, a promise of it, done in parts with the Working panel up.
var HIST_BUSY_STEPS = 40, HIST_BUSY_PART = 25;
// exprs: the lengths typed as parameters ({field: {e, u}}); the other fields are plain numbers, unlinked.
function histEdit(i, values, exprs){
  if (!histEditInfo(histLine(), i)) return -1;
  var before = histLineCopy();                                      // (before anything changes: to take it back)
  histFresh();                                                      // steps after a change made in the middle: up to date first
  var L = histLine(), info = histEditInfo(L, i), title = info && info.title;
  if (!info){ histLinePut(before); return -1; }
  histKeepOrig(L, i);
  info.change(L.steps[i], values);
  if (exprs !== undefined){
    var keep = {};
    info.fields.forEach(function (f) { if (exprs && exprs[f.k]) keep[f.k] = exprs[f.k]; });
    if (Object.keys(keep).length) L.steps[i].exprs = keep; else delete L.steps[i].exprs;
  }
  L.edited = i;
  var finish = function (failed) {
    histSetLine(L); SEL = []; draw(); persist(); histChanged();
    HIST_EDITS.push({before: before, after: histLineCopy(), name: title, seq: ++HIST_SEQ});
    if (HIST_EDITS.length > HIST_EDITS_MAX) HIST_EDITS.shift();
    HIST_EDITS_UNDONE = [];
    return failed;
  };
  if (L.steps.length - i <= HIST_BUSY_STEPS || typeof busyRun !== 'function') return finish(histReplay(L, i));
  var failed = 0, parts = [];
  for (var a = i; a < L.steps.length; a += HIST_BUSY_PART) (function (a) {
    parts.push({label: 'Steps ' + (a + 1) + ' to ' + Math.min(a + HIST_BUSY_PART, L.steps.length) + ' of ' + L.steps.length,
                fn: function () { failed += histReplay(L, a, a + HIST_BUSY_PART); }});
  })(a);
  return busyRun('Doing the steps after it again…', parts).then(function () { return finish(failed); });
}

/* ---- deleting a step, as in Fusion: it's taken out of the line, and the steps after it are done again without it.
   One that needed it (its shape is gone now) turns red. Undo (Ctrl+Z) puts it back. A step that opened or started a
   drawing can't be deleted: the steps after it are another drawing's. Returns how many turned red (or a promise of
   it, done in parts with the Working panel up), or a string saying why it can't be deleted. */
function histDelete(i){
  var L0 = histLine(), st0 = L0.steps[i];
  if (!st0) return 'There’s no such step.';
  if (st0.kind) return 'This step opened or started a drawing. Delete the steps after it instead.';
  var name = (histSteps()[i] || {}).name || 'the step';
  var before = histLineCopy();                                      // (before anything changes: to take it back)
  histFresh();
  var L = histLine();
  histKeepOrig(L, i);                                               // each later step keeps what it first did
  L.steps.splice(i, 1); L.s.splice(i + 1, 1);                       // the step, and the drawing just after it
  if (i < L.n) L.n--;
  L.edited = i;
  return histReplayRecord(L, i, before, 'Delete ' + name);
}
// Remove every step after the marker (the steps undone, still kept to go forward to). Undo puts them back.
function histDropAfter(){
  var n = REDO.length;
  if (!n) return 0;
  var before = histLineCopy();
  REDO = []; HIST_STALE_FROM = null;
  persist(); histChanged();
  HIST_EDITS.push({before: before, after: histLineCopy(), name: 'Remove ' + n + (n === 1 ? ' step' : ' steps') + ' after the marker', seq: ++HIST_SEQ});
  if (HIST_EDITS.length > HIST_EDITS_MAX) HIST_EDITS.shift();
  HIST_EDITS_UNDONE = [];
  return n;
}
// Do the steps from 'from' again, put the line back, and keep the change for Undo (as one): how many turned red, or a
// promise of it for a long line (done in parts, with the Working panel up)
function histReplayRecord(L, from, before, name){
  var finish = function (failed) {
    histSetLine(L); SEL = []; draw(); persist(); histChanged();
    HIST_EDITS.push({before: before, after: histLineCopy(), name: name, seq: ++HIST_SEQ});
    if (HIST_EDITS.length > HIST_EDITS_MAX) HIST_EDITS.shift();
    HIST_EDITS_UNDONE = [];
    return failed;
  };
  if (from >= L.steps.length) return finish(0);
  if (L.steps.length - from <= HIST_BUSY_STEPS || typeof busyRun !== 'function') return finish(histReplay(L, from));
  var failed = 0, parts = [];
  for (var a = from; a < L.steps.length; a += HIST_BUSY_PART) (function (a) {
    parts.push({label: 'Steps ' + (a + 1) + ' to ' + Math.min(a + HIST_BUSY_PART, L.steps.length) + ' of ' + L.steps.length,
                fn: function () { failed += histReplay(L, a, a + HIST_BUSY_PART); }});
  })(a);
  return busyRun('Doing the steps after it again…', parts).then(function () { return finish(failed); });
}

/* ---- the panel for it: double-click a step */
var HIST_EDITING = null;
function histEditOpen(i, chip){
  var L = histLine(), info = histEditInfo(L, i), st = L.steps[i];
  if (!info){
    if (st && st.recipe && HIST_OPS[st.recipe.op])
      toast('info', 'Nothing to change in this step', 'It has no numbers of its own. When you change a step before it, it\u2019s done again on its shapes as they are then.');
    else
      toast('info', 'This step can\u2019t be changed', 'Steps that drew a rectangle, circle, line or text, and fillets, offsets, arrays, nests, moves, resizes, rotations, stretches and points moved, can be changed. Others can be gone back to, not changed (yet).');
    return;
  }
  histEditClose();
  HIST_EDITING = {i: i};
  var box = document.createElement('div');
  box.id = 'histEdit'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Change ' + info.title);
  var head = document.createElement('div'); head.className = 'heHead';
  var h = document.createElement('b'); h.textContent = 'Change: ' + info.title; head.appendChild(h);
  box.appendChild(head);
  var inputs = [];
  info.fields.forEach(function (f) {
    var row = document.createElement('label'); row.className = 'heRow';
    var t = document.createElement('span'); t.textContent = f.label; row.appendChild(t);
    if (f.kind === 'choice'){                             // a list to choose from (Nest's rotation)
      var sel = document.createElement('select');
      f.options.forEach(function (o) {
        var op = document.createElement('option'); op.value = String(o[0]); op.textContent = o[1];
        if (o[0] === f.value) op.selected = true;
        sel.appendChild(op);
      });
      sel.value = String(f.value);
      row.appendChild(sel); row.appendChild(document.createElement('span'));
      box.appendChild(row);
      inputs.push({f: f, inp: sel});
      return;
    }
    var inp = document.createElement('input'); inp.type = 'text'; inp.autocomplete = 'off';
    if (f.kind !== 'text') inp.inputMode = 'decimal';
    var shown = f.kind === 'len' ? fmtDisp(f.value) : f.kind === 'deg' ? String(parseFloat((+f.value).toFixed(3))) :
                f.kind === 'pct' ? String(parseFloat((f.value * 100).toFixed(2))) : String(f.value == null ? '' : f.value);
    inp.value = f.expr && f.kind !== 'text' ? f.expr.e : shown;
    row.appendChild(inp);
    var tag = f.kind === 'len' ? unitTag() : f.kind === 'deg' ? '\u00b0' : f.kind === 'pct' ? '%' : f.kind === 'count' ? 'copies' : '';
    var u = document.createElement('span'); u.className = 'heUnit'; u.textContent = tag;
    row.appendChild(u);
    if (f.kind !== 'text'){
      inp.title = f.kind === 'len' ? 'A length, or a parameter or arithmetic with one (wall, bit / 2, material - 3): the step remembers it and follows the parameter'
                                   : 'A number, or a parameter or arithmetic with one (count, angle / 2): each parameter counts as the number it was typed as';
      if (f.expr){ u.textContent = '= ' + shown + (tag ? (f.kind === 'deg' || f.kind === 'pct' ? '' : ' ') + tag : ''); u.style.whiteSpace = 'nowrap'; }
    }
    box.appendChild(row);
    inputs.push({f: f, inp: inp});
  });
  var note = document.createElement('p'); note.className = 'heNote';
  note.textContent = 'The steps after it are done again. Any that can\u2019t be turn red and are skipped. Undo (Ctrl+Z) takes the change back.';
  box.appendChild(note);
  var btns = document.createElement('div'); btns.className = 'mirBtns';
  var cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = 'Cancel';
  var ok = document.createElement('button'); ok.type = 'button'; ok.className = 'primary'; ok.textContent = 'Change';
  btns.appendChild(cancel); btns.appendChild(ok); box.appendChild(btns);
  var apply = function () {
    var v = {}, ex = {}, bad = null, badWhy = '';
    inputs.forEach(function (x) {
      // a measurement or number (unlinked); arithmetic without names (worked out once); or with parameters (remembered)
      var r = histFieldRead(x.f, x.inp.value);
      if (r.why){ if (!bad){ bad = x; badWhy = x.f.label + ': ' + r.why; } return; }
      v[x.f.k] = r.v;
      if (r.expr) ex[x.f.k] = r.expr;
    });
    if (bad){ toast('warn', 'That isn’t a number it can use', badWhy); bad.inp.focus(); return; }
    histEditClose();
    Promise.resolve(histEdit(i, v, ex)).then(function (failed) {
    if (failed > 0) toast('warn', 'Changed: ' + failed + (failed === 1 ? ' step after it couldn’t be done again' : ' steps after it couldn’t be done again'),
                          (failed === 1 ? 'It’s red on the History bar, and skipped. ' : 'They’re red on the History bar, and skipped. ') + 'Hover over a red step to see why. Changing this step back brings it back.');
    });
  };
  ok.addEventListener('click', apply);
  cancel.addEventListener('click', histEditClose);
  box.addEventListener('keydown', function (e) {
    if (e.key === 'Enter'){ e.preventDefault(); e.stopPropagation(); apply(); }
    else if (e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); histEditClose(); }
    else e.stopPropagation();                              // typing here isn't a shortcut
  });
  document.getElementById('canvasWrap').appendChild(box);
  if (chip && chip.offsetLeft !== undefined){
    var bar = document.getElementById('histBar'), list = document.getElementById('histSteps');
    box.style.left = Math.max(10, Math.min(bar.offsetLeft + chip.offsetLeft - list.scrollLeft, bar.offsetLeft + bar.offsetWidth - 310)) + 'px';
  }
  if (inputs[0]){ inputs[0].inp.focus(); if (inputs[0].inp.select) inputs[0].inp.select(); }
}
function histEditClose(){
  var b = document.getElementById('histEdit');
  if (b) b.remove();
  HIST_EDITING = null;
}
