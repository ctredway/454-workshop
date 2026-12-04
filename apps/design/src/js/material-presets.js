// Saved materials (Clint, 2026-12-04: "load a template that has certain material dimensions already set up"): the
// boards he cuts again and again, picked in Job setup to fill in its size, thickness, XY zero and Z zero at once.
// Kept on this computer for every drawing (UICFG.materials, sizes in mm), not in a drawing. Picking one is one Undo
// step; the thickness goes the way a typed one does (stockThickSet), so toolpaths it affects are worked out again.
// What isn't kept: the units (the drawing's own), Lift inside a part and where the material sits on the machine.
var MAT_MAX = 50;

function matList(){ return Array.isArray(UICFG.materials) ? UICFG.materials : (UICFG.materials = []); }
// A saved material as it would be kept: checked, so a damaged entry is never used
function matClean(p){
  if (!p || typeof p !== 'object' || typeof p.name !== 'string' || !p.name.trim() || !(p.w > 0) || !(p.h > 0)) return null;
  var o = p.origin === 'corner' ? 'fl' : p.origin;
  return {name: p.name.trim().slice(0, 60), w: +p.w, h: +p.h, t: p.t > 0 ? +p.t : 0,
          origin: ORIGIN_NAMES[o] ? o : 'fl', zero: p.zero === 'bottom' ? 'bottom' : 'top'};
}
// The material as Job setup has it now
function matNow(name){
  var st = DOC.stock;
  return matClean({name: name || 'x', w: st.w, h: st.h, t: st.t, origin: originKey(), zero: st.zero});
}
var MAT_NEAR = 0.005;                                          // mm: a size typed in inches comes back a hair off
function matSame(a, b){
  return !!a && !!b && Math.abs(a.w - b.w) < MAT_NEAR && Math.abs(a.h - b.h) < MAT_NEAR && Math.abs(a.t - b.t) < MAT_NEAR &&
         a.origin === b.origin && a.zero === b.zero;
}
// "48 × 46 × 1 in", in the drawing's units; no thickness, no third number
function matSay(p, u){
  u = u || stockUnits();
  var f = function (mm) { return fmtStockLen(mm, u); };
  return f(p.w) + ' × ' + f(p.h) + (p.t > 0 ? ' × ' + f(p.t) : '') + ' ' + (u === 'in' ? 'in' : 'mm');
}
function matSayAll(p){
  return matSay(p) + (p.t > 0 ? '' : ' (no thickness saved)') + ', XY zero at the ' + ORIGIN_NAMES[p.origin] +
         ', Z zero ' + (p.zero === 'bottom' ? 'on the spoilboard' : 'on top of the material');
}

// Use a saved material: one Undo step for all of it. A thickness not saved leaves the one set alone.
function matUse(i){
  var p = matClean(matList()[i]);
  if (!p) return Promise.resolve(false);
  if (matSame(p, Object.assign(matNow(), p.t > 0 ? {} : {t: 0}))) { matSync(); return Promise.resolve(false); }
  pushUndo('Material: ' + p.name);
  DOC.stock.w = p.w; DOC.stock.h = p.h;                        // in Job setup's order: the size, as typed in its boxes,
  setJobOrigin(p.origin, true);                                // then XY zero, which keeps parts where they are on the material
  DOC.stock.zero = p.zero;
  var done = function () {
    syncStockUI(); persist(); renderToolpathPanel(); fitStock(); draw();
    toast('ok', 'Material: ' + p.name, matSayAll(p) + '. Undo takes it back.');
    return true;
  };
  if (p.t > 0 && Math.abs((DOC.stock.t || 0) - p.t) >= 1e-9)
    return stockThickSet(p.t, fmtStockLen(p.t, stockUnits()), true).then(done);
  return Promise.resolve(done());
}
// Keep what Job setup has now under a name; the same name again asks before replacing it
function matSave(name){
  name = String(name || '').trim();
  if (!name){ toast('warn', 'Give it a name', 'Something you’ll know it by, like “Walnut slab” or “½ ply”.'); return Promise.resolve(false); }
  var p = matNow(name), list = matList();
  var at = list.findIndex(function (q) { return q && String(q.name).trim().toLowerCase() === name.toLowerCase(); });
  var keep = function () {
    if (at >= 0) list[at] = p; else {
      if (list.length >= MAT_MAX){ toast('warn', 'Too many saved materials', 'Forget one you no longer use, then save this one.'); return false; }
      list.push(p);
    }
    list.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
    uiCfgSave(); matNameHide(); matSync();
    toast('ok', 'Saved “' + p.name + '”', matSayAll(p) + '. Pick it in Job setup for any drawing.');
    return true;
  };
  if (at < 0) return Promise.resolve(keep());
  return uiDialog({title: 'Replace “' + list[at].name + '”?',
                   body: 'You have a saved material by that name: ' + (matClean(list[at]) ? matSayAll(matClean(list[at])) : 'it can’t be read') +
                         '.\n\nReplace it with ' + matSayAll(p) + '?',
                   ok: 'Replace it', cancel: 'Keep the old one'}).then(function (ok) { return ok ? keep() : false; });
}
function matForget(i){
  var list = matList(), p = list[i];
  if (!p) return Promise.resolve(false);
  return uiDialog({title: 'Forget “' + p.name + '”?', body: 'It comes off the list of saved materials. Drawings already using it keep their material.',
                   ok: 'Forget it', cancel: 'Keep it', danger: true}).then(function (ok) {
    if (!ok) return false;
    list.splice(i, 1); uiCfgSave(); matSync();
    return true;
  });
}

// Job setup's Saved materials row: the list shows the one that matches the material now, if any
function matSync(){
  var sel = document.getElementById('stkMat');
  if (!sel) return;
  var now = matNow(), list = matList(), on = -1;
  sel.textContent = '';
  var first = document.createElement('option');
  first.value = '';
  first.textContent = list.length ? 'Choose a saved material…' : 'None saved yet';
  sel.appendChild(first);
  list.forEach(function (q, i) {
    var p = matClean(q); if (!p) return;
    var o = document.createElement('option');
    o.value = String(i); o.textContent = p.name; o.title = matSayAll(p);
    sel.appendChild(o);
    if (on < 0 && matSame(p, p.t > 0 ? now : Object.assign({}, now, {t: 0}))) on = i;
  });
  sel.value = on >= 0 ? String(on) : '';
  sel.disabled = !list.length;
  document.getElementById('stkMatForget').disabled = on < 0;
  var say = document.getElementById('stkMatSay');
  say.textContent = on >= 0 ? matSayAll(matClean(list[on])) + '.' : '';
  say.hidden = on < 0;
}
function matNameShow(){
  var row = document.getElementById('stkMatNameRow'), inp = document.getElementById('stkMatName');
  row.hidden = false;
  var on = document.getElementById('stkMat').value;           // a saved one picked: its name, to update it; else the size
  inp.value = on !== '' && matList()[+on] ? matList()[+on].name : matSay(matNow());
  inp.focus(); if (inp.select) inp.select();
}
function matNameHide(){ document.getElementById('stkMatNameRow').hidden = true; }
function matWire(){
  var sel = document.getElementById('stkMat'), inp = document.getElementById('stkMatName');
  sel.addEventListener('change', function () { if (sel.value !== '') matUse(+sel.value).then(matSync); });
  document.getElementById('stkMatForget').addEventListener('click', function () { if (sel.value !== '') matForget(+sel.value); });
  document.getElementById('stkMatSave').addEventListener('click', matNameShow);
  document.getElementById('stkMatOk').addEventListener('click', function () { matSave(inp.value); });
  document.getElementById('stkMatCancel').addEventListener('click', matNameHide);
  inp.addEventListener('keydown', function (e) {
    if (e.key === 'Enter'){ e.preventDefault(); matSave(inp.value); }
    else if (e.key === 'Escape'){ e.preventDefault(); e.stopPropagation(); matNameHide(); }
  });
  matSync();
}
