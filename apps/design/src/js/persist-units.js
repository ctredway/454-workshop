/* ---------------- persistence ---------------- */
function persist(){
  if (typeof DRY !== 'undefined' && DRY) return;        // a preview, or the history doing steps again: not a change to keep
  if (typeof renderLayers === 'function' && !persist.layerQueued){
    persist.layerQueued = true;
    setTimeout(function(){ persist.layerQueued = false; renderLayers(); }, 0);
  }
  // every shape has its id from the change that made it, so a tool that works out its result before recording its
  // step (Fillet corners) keeps it on the shapes it makes: the history knows them by it (history.js)
  if (typeof histGiveIds === 'function') histGiveIds();
  if (typeof dimsFollow === 'function') dimsFollow();   // dimensions onto shapes a tool remade, or removed (dimension-follow.js)
  if (typeof keepsRun === 'function') keepsRun();       // shapes kept lined up put back in line (keep-lined-up.js)
  if (typeof linesFollow === 'function') linesFollow(); // construction lines onto the points they were drawn from (line-attach.js)
  if (typeof mirrorsRun === 'function') mirrorsRun();   // mirrored copies made again from their originals (mirror-keep.js)
  markUnsaved();                                        // changed since it was last saved to a file (unsaved.js)
  histChanged();                                        // the History bar's last step, and the history kept
  try{ localStorage.setItem('d454Design', docForStorage()); }
  catch(e){                                             // say so: losing work quietly is the worst outcome
    if (!persist.warned){ persist.warned = true;
      toast('err', 'This drawing couldn\u2019t be saved in the browser', 'The browser\u2019s storage is full. Save the drawing to a file to keep it.'); }
  }
}
// Material is often sold in inches even when the work is metric, so its size can be entered
// in either. The drawing always stays in millimetres.
// The drawing's units, kept with it (DOC.stock.units), so it shows the same on every computer (Clint, 2026-10-26: "I think
// the drawing should know what units to use and Design should honor that"). Settings' units are for new drawings.
function stockUnits(){
  var u = DOC && DOC.stock && DOC.stock.units;
  if (u === 'in' || u === 'mm') return u;
  return UICFG.stockUnits === 'in' ? 'in' : 'mm';
}
// A drawing saved before it kept its units: inches if its material is a whole number of sixteenths of an inch and not a
// whole number of millimetres (48 x 48 in is 1219.2 mm), else this computer's choice. Kept with it from then on.
function stockUnitsGuess(st){
  if (!st || st.units === 'in' || st.units === 'mm') return st && st.units;
  var inch = function (v) { var s = v / 25.4 * 16; return v > 0 && Math.abs(s - Math.round(s)) < 1e-6; };
  var mm = function (v) { return Math.abs(v - Math.round(v)) < 1e-6; };
  if (inch(st.w) && inch(st.h) && !(mm(st.w) && mm(st.h))) return 'in';
  return UICFG.stockUnits === 'in' ? 'in' : 'mm';
}
// Display units. The drawing itself is always millimetres; these only change what is shown
// and what typed dimension values mean.
function dispIn(){ return stockUnits() === 'in'; }
function toDisp(mm){ return dispIn() ? mm / 25.4 : mm; }
function fmtDisp(mm, dp){ return toDisp(mm).toFixed(dp !== undefined ? dp : (dispIn() ? 3 : 2)); }
function unitTag(){ return dispIn() ? 'in' : 'mm'; }
function fmtStockLen(mm, u){
  if (u === 'in') return libFraction(mm / 25.4 + 1e-12);   // 304.8 -> "12", 12.7 -> "1/2", else decimals
  return String(+mm.toFixed(3));
}
// "12", "12.5", "12 1/2", "12-1/2", "3/4"; a trailing mm, in or " overrides the chosen units
// Every typed LENGTH goes through here: a plain number means the document units, and a unit
// written after it wins ("25mm" while working in inches, or 1/2" while working in mm).
// Angles, counts and percentages are not lengths and are left alone.
// A length typed in any box: a measurement (below), or arithmetic and parameters, worked out once
// (600 - 2 * thickness). NaN if it's neither. Boxes that remember an expression read lenInPlain first.
function lenIn(txt){
  var v = lenInPlain(txt);
  if (!isNaN(v) || typeof paramTry !== 'function' || !String(txt).trim()) return v;
  var r = paramTry(String(txt).trim(), stockUnits());
  return r.why ? NaN : r.v;
}
// A measurement as it's written on a tape or a drawing: 12, 12.5, 3/4, 12 1/2, with a unit or in the shown units
function lenInPlain(txt){
  var t = String(txt).trim().toLowerCase();
  if (!t) return NaN;
  var u = stockUnits(), m = /^(.*?)\s*(mm|cm|in|"|\u2033)$/.exec(t);
  if (m){ t = m[1].trim(); u = m[2] === 'mm' ? 'mm' : m[2] === 'cm' ? 'cm' : 'in'; }
  var sign = 1;
  if (/^[+-]/.test(t)){ if (t.charAt(0) === '-') sign = -1; t = t.slice(1).trim(); }
  var v = NaN, f;
  if ((f = /^(\d+(?:\.\d+)?)\s*[- ]\s*(\d+)\s*\/\s*(\d+)$/.exec(t))) v = +f[1] + f[2] / f[3];
  else if ((f = /^(\d+)\s*\/\s*(\d+)$/.exec(t))) v = f[1] / f[2];
  else if (/^\d*\.?\d+$/.test(t)) v = parseFloat(t);
  if (!isFinite(v)) return NaN;
  return sign * (u === 'in' ? v * 25.4 : u === 'cm' ? v * 10 : v);
}
function parseStockLen(txt, u){
  var t = String(txt).trim().toLowerCase();
  var m = /^(.*?)\s*(mm|in|"|″)$/.exec(t);
  if (m){ t = m[1].trim(); u = m[2] === 'mm' ? 'mm' : 'in'; }
  var v = NaN, mm2;
  if ((mm2 = /^(\d+(?:\.\d+)?)\s*[- ]\s*(\d+)\s*\/\s*(\d+)$/.exec(t))) v = +mm2[1] + mm2[2] / mm2[3];
  else if ((mm2 = /^(\d+)\s*\/\s*(\d+)$/.exec(t))) v = mm2[1] / mm2[2];
  else if (/^\d*\.?\d+$/.test(t)) v = parseFloat(t);
  if (!(v > 0) || !isFinite(v)) return NaN;
  return u === 'in' ? v * 25.4 : v;
}
function syncStockUI(){
  if (typeof bgChipSync === 'function') bgChipSync();
  var u = stockUnits();
  document.getElementById('stkUnits').value = u;
  document.getElementById('stkW').value = fmtStockLen(DOC.stock.w, u);
  document.getElementById('stkH').value = fmtStockLen(DOC.stock.h, u);
  var ok0 = originKey();
  Array.prototype.forEach.call(document.getElementById('stkOriginPick').children, function (b) {
    if (b.dataset && b.dataset.o) b.setAttribute('aria-checked', b.dataset.o === ok0 ? 'true' : 'false');
  });
  document.getElementById('stkOriginName').textContent = ORIGIN_NAMES[ok0].charAt(0).toUpperCase() + ORIGIN_NAMES[ok0].slice(1);
  document.getElementById('stkT').value = DOC.stock.t > 0 ? fmtStockLen(DOC.stock.t, u) : '';
  document.getElementById('stkZ').value = DOC.stock.zero === 'bottom' ? 'bottom' : 'top';
  document.getElementById('stkHop').value = DOC.stock.hop > 0 ? fmtStockLen(DOC.stock.hop, u) : '';
  if (typeof matSync === 'function') matSync();              // the saved material this is, if any
  var eq = document.getElementById('stkEq');
  eq.textContent = u === 'in'
    ? '= ' + DOC.stock.w.toFixed(2) + ' \u00d7 ' + DOC.stock.h.toFixed(2) + ' mm in the drawing. Fractions work: 12 1/2 or 3/4.'
    : '= ' + (DOC.stock.w / 25.4).toFixed(3) + ' \u00d7 ' + (DOC.stock.h / 25.4).toFixed(3) + ' in';
}
function restore(){ // startup ONLY: pulls the persisted doc. Never call after setting DOC.
  try{
    var s = localStorage.getItem('d454Design') || localStorage.getItem('kerfDesign'); // fallback: pre-rename work
    if (s){ var d = JSON.parse(s); if (d && d.stock) DOC = d; }
  }catch(e){}
  histRestoreStored();                                // its history, kept in the browser's storage (history.js)
  if (DOC.stock && !DOC.stock.units) DOC.stock.units = stockUnits();   // from before drawings kept their units: as it was shown
  syncStockUI();
  tpRebuildAll();                                     // toolpaths come back as settings only
}

