/* ---------------- a shape left behind ----------------
   Align, the Selection box's X, Y, W and H, and the resize handles change the shapes that are selected. With only an
   outline selected, what's drawn inside it stays where it was, which is easy to miss: Clint's letter Q was cut with its
   outer outline centred in new material and its inner one left 1" out of place (2026-12-01). So when shapes inside one
   just changed didn't change with it, a message says so, with a button that brings them along. Nothing is moved unless
   it's pressed: an outline is often meant to change by itself. */
// Before the change: the shapes inside those about to change (idx; SEL if not given), and where everything is
function leftBefore(idx){
  idx = idx || SEL;
  if (!camReady() || (typeof DRY !== 'undefined' && DRY)) return null;
  var outs = [], inside = {};
  idx.forEach(function (i) {
    var e = DOC.ents[i];
    if (!e || e.con || e.tp) return;
    tpOutlinesById([entId(e)]).forEach(function (o) { outs.push(o); });
  });
  if (!outs.length) return null;
  var boxes = outs.map(function (o) {
    var b = {x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity};
    o.loop.forEach(function (q) { b.x0 = Math.min(b.x0, q[0]); b.y0 = Math.min(b.y0, q[1]); b.x1 = Math.max(b.x1, q[0]); b.y1 = Math.max(b.y1, q[1]); });
    return b;
  });
  DOC.ents.forEach(function (e, i) {
    if (!e || idx.indexOf(i) >= 0 || e.con || e.tp || !entEditable(e)) return;
    if (multiSheet() && e.sheet !== DOC.ents[idx[0]].sheet) return;      // sheets share one drawing space
    var b = entBBox(e);
    if (!b) return;
    var cand = outs.filter(function (o, k) { var B = boxes[k]; return b.x0 > B.x0 && b.y0 > B.y0 && b.x1 < B.x1 && b.y1 < B.y1; });
    if (!cand.length) return;
    var mine = tpOutlinesById([entId(e)])[0];                             // closed shapes: what's cut. Lines and notes aren't counted
    if (!mine) return;
    if (cand.some(function (o) { return mine.loop.every(function (q) { return Geom.pointInLoop(q[0], q[1], o.loop); }); })) inside[entId(e)] = snapJSON(e);
  });
  if (!Object.keys(inside).length) return null;
  return {ids: idx.map(function (i) { return entId(DOC.ents[i]); }), box: leftBox(idx.map(function (i) { return DOC.ents[i]; })), inside: inside};
}
function leftBox(ents){
  return ents.map(entBBox).reduce(function (a, b) { return bbUnion(a, b); }, null);
}
// After it, when it's been kept (persist: what's kept lined up has followed by now): say what was left
function leftAfter(was){
  if (!was) return null;
  var ents = was.ids.map(entById);
  if (ents.some(function (e) { return !e; })) return null;
  var a = was.box, b = leftBox(ents), aw = a.x1 - a.x0, ah = a.y1 - a.y0;
  if (!(aw > 1e-9) || !(ah > 1e-9)) return null;
  var sx = (b.x1 - b.x0) / aw, sy = (b.y1 - b.y0) / ah;
  if (Math.abs(sx - sy) < 1e-6) sx = sy;                                  // evenly: circles stay circles
  if (Math.abs(sx - 1) < 1e-9) sx = 1;
  if (Math.abs(sy - 1) < 1e-9) sy = 1;
  var fx = b.x0 - a.x0, fy = b.y0 - a.y0, same = sx === 1 && sy === 1;
  if (same && Math.abs(fx) < 1e-9 && Math.abs(fy) < 1e-9) return null;
  var left = Object.keys(was.inside).filter(function (id) { var e = entById(id); return e && snapJSON(e) === was.inside[id]; });
  if (!left.length) return null;
  var n = left.length, el = toast('info', n === 1 ? 'A shape inside didn’t change with it' : n + ' shapes inside didn’t change with it',
    (n === 1 ? 'It’s' : 'They’re') + ' where ' + (n === 1 ? 'it was' : 'they were') + '. If ' + (n === 1 ? 'it belongs' : 'they belong') +
    ' with the outline, bring ' + (n === 1 ? 'it' : 'them') + ' along. Group shapes (Ctrl+G) to keep them together.');
  var at = JSON.stringify(b), done = false;
  function bring(){
    if (done) return false;
    done = true;
    if (el && el.remove) el.remove();
    var now = was.ids.map(entById), mine = left.map(entById);
    if (now.some(function (e) { return !e; }) || JSON.stringify(leftBox(now)) !== at ||
        left.some(function (id, k) { return !mine[k] || snapJSON(mine[k]) !== was.inside[id]; })){
      toast('info', 'Nothing was moved', 'The shapes have changed since. Undo, select them all, and do it again.');
      return false;
    }
    pushUndo(same ? 'Move' : 'Resize');
    if (same) histRecipe({op: 'move', ids: left.slice(), dx: fx, dy: fy});
    mine.forEach(function (e) {
      if (!same) scaleEnt(e, a.x0, a.y0, sx, sy);
      moveEntity(e, fx, fy);
    });
    persist(); renderToolpathPanel(); draw();
    return true;
  }
  if (el && el.querySelector){
    var btn = document.createElement('button');
    btn.textContent = n === 1 ? 'Bring it along' : 'Bring them along';
    btn.style.cssText = 'display:block;margin-top:6px;font-size:12px;padding:3px 9px';
    btn.addEventListener('click', bring);
    (el.querySelector('.tmsg') || el).appendChild(btn);
  }
  return {left: left, bring: bring, el: el};
}
