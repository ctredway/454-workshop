// ---- what an AI may read ----
// The desktop app can let an AI the user already has (Claude) read the open drawing, to look it over before it's cut:
// File > AI access, off until it's turned on (apps/desktop/src/ai). These are its only requests, and reading changes
// nothing: no toolpath is worked out again, nothing is selected, nothing goes on the undo list.
//   aiRead('job' | 'shapes' | 'toolpaths' | 'warnings')   plain data, or {error}
// Sizes are in the drawing's own units (units: 'in' or 'mm'), measured from X0 Y0, as on the screen.
var AI_READS = {job: aiJob, shapes: aiShapes, toolpaths: aiToolpaths, warnings: aiWarnings};
var AI_SHAPES_MAX = 300;                                  // the most shapes listed; the rest are counted
function aiRead(what){
  if (!Object.prototype.hasOwnProperty.call(AI_READS, what)) return {error: 'There is no request called that.'};
  // Some of what's read here tidies the drawing as it goes (gives a shape an id, notes a toolpath's depth), so it's all
  // read from a stand-in: its own lists of shapes and toolpaths, put aside afterwards.
  var real = DOC, made = HIST_MADE, next = HIST_IDS_NEXT;
  try {
    HIST_MADE = []; HIST_IDS_NEXT = null;
    DOC = Object.assign({}, real, {
      ents: (real.ents || []).map(function (e, i) { return e._id ? e : Object.assign({}, e, {_id: 'unnamed' + i}); }),
      toolpaths: (real.toolpaths || []).map(function (t) { return Object.assign({}, t); }),
      stock: Object.assign({}, real.stock), params: (real.params || []).slice()
    });
    return JSON.parse(JSON.stringify(AI_READS[what]()));
  } catch (e){
    return {error: '454 Design couldn’t read that: ' + e.message};
  } finally { DOC = real; HIST_MADE = made; HIST_IDS_NEXT = next; }
}
function aiLen(mm){ return +toDisp(mm).toFixed(dispIn() ? 4 : 3); }
function aiRate(mmMin){ return +toDisp(mmMin).toFixed(dispIn() ? 1 : 0); }

function aiJob(){
  var st = DOC.stock, m = machineSize();
  return {
    units: unitTag(), name: DOC.name || 'Untitled drawing', designVersion: DESIGN_VERSION, savedToAFile: !drawingUnsaved(),
    material: {width: aiLen(st.w), height: aiLen(st.h), thickness: st.t > 0 ? aiLen(st.t) : null,
               thicknessNote: st.t > 0 ? undefined : 'not set in Job setup, so depths can’t be checked against it'},
    xyZero: ORIGIN_NAMES[originKey()] || originKey(), zZero: st.zero === 'bottom' ? 'the spoilboard, under the material' : 'the top of the material',
    machineWorkArea: m ? {width: aiLen(m.w), height: aiLen(m.h)} : null,
    sheets: multiSheet() ? sheetList().map(function (s) { return {name: s.name, shown: s.id === DOC.activeSheet}; }) : undefined,
    parameters: DOC.params.map(function (p) { var r = paramTry(p.name, p.unit); return {name: p.name, typed: p.expr, value: r.why ? null : aiLen(r.v), problem: r.why}; }),
    counts: {shapes: DOC.ents.length, toolpaths: DOC.toolpaths.length}
  };
}

var AI_KINDS = {rect: 'rectangle', circle: 'circle', poly: 'outline', path: 'outline with curves', line: 'line', arc: 'arc', text: 'text', group: 'group'};
function aiOffMaterial(b){
  var r = stockRect(), t = 0.01;
  return b.x0 < r.x0 - t || b.y0 < r.y0 - t || b.x1 > r.x1 + t || b.y1 > r.y1 + t;
}
function aiShapes(){
  var used = {};
  tpList().forEach(function (tp) { (tp.ents || []).forEach(function (id) { (used[id] || (used[id] = [])).push(tp.name); }); });
  return {
    units: unitTag(), total: DOC.ents.length, listed: Math.min(DOC.ents.length, AI_SHAPES_MAX),
    shapes: DOC.ents.slice(0, AI_SHAPES_MAX).map(function (e) {
      var b = entBBox(e), ly = layerById(e.layer);
      return {id: e._id, kind: AI_KINDS[e.t] || e.t, left: aiLen(b.x0), bottom: aiLen(b.y0), width: aiLen(b.x1 - b.x0), height: aiLen(b.y1 - b.y0),
              diameter: e.t === 'circle' ? aiLen(e.r * 2) : undefined, text: e.t === 'text' ? String(e.str) : undefined,
              open: e.t === 'line' || e.t === 'arc' || ((e.t === 'poly' || e.t === 'path') && !e.closed) ? true : undefined,
              construction: e.con ? true : undefined, layer: ly ? ly.name : undefined, layerHidden: ly && ly.visible === false ? true : undefined,
              sheet: multiSheet() ? sheetTitle(e.sheet) : undefined, offTheMaterial: !e.con && aiOffMaterial(b) ? true : undefined,
              cutBy: used[e._id] || []};
    })
  };
}

// A toolpath whose shapes or material changed since it was worked out. Design works it out again itself before saving
// G-code; here it's only said, as doing it would change the drawing.
function aiStale(tp){ return !tp.moves || tpStale(tp); }
function aiToolpaths(){
  return {
    units: unitTag(), feedUnits: unitTag() + ' a minute', note: 'In the order they are cut. Times are rough: acceleration isn’t counted.',
    toolpaths: tpList().map(function (tp, i) {
      var t = tp.toolId ? libTool(tp.toolId) : null, stale = aiStale(tp), profile = tp.side === 'outside' || tp.side === 'inside' || tp.side === 'on';
      var passes = tp.side === 'vcarve' ? 0 : tpPassCount(tpDepth(tp), tp.step), tabs = tp.tabsOn ? tpTabTotal(tp) : 0, cone = tp.side === 'vcarve' || tp.side === 'chamfer';
      return {
        order: i + 1, name: tp.name, kind: tpKindName(tp), sheet: multiSheet() ? sheetTitle(tpSheetOf(tp)) : undefined, inTheGcode: !tp.exclude, shapes: (tp.ents || []).slice(),
        bit: {name: t ? t.name : undefined, diameter: aiLen(tp.dia), vAngleDegrees: cone ? tp.vAngle || (tp.side === 'chamfer' ? 90 : 60) : undefined,
              cuttingLength: tpFluteMM(tp) > 0 ? aiLen(tpFluteMM(tp)) : undefined},
        spindleRpm: tp.rpm || 18000, feed: aiRate(tp.feed), plunge: aiRate(tp.plunge || Math.round(tp.feed / 2)),
        depth: aiLen(tpDepth(tp)), throughTheMaterial: DOC.stock.t > 0 && tpDepth(tp) >= DOC.stock.t - 1e-6,
        perPass: tp.step > 0 ? aiLen(tp.step) : undefined, passes: passes || undefined,
        rampIn: !profile && tp.side !== 'pocket' ? undefined : tp.rampOff ? 'none: plunges straight down' : aiLen(tpRamp(tp)),
        leads: profile && tp.side !== 'on' ? tp.leadType || 'none' : undefined,
        leftOnTheWalls: tp.allowance > 0 ? aiLen(tp.allowance) : undefined, finishingPass: tp.allowance > 0 ? !!tp.finishPass : undefined,
        tabs: !profile ? undefined : tabs ? {count: tabs, thickness: aiLen(tp.tabThk || 0.5), length: aiLen(tp.tabLen || 4), style: tp.tabStyle === '3d' ? '3D' : 'flat'} : 'none',
        needsRecalculating: stale || undefined, roughTime: stale ? undefined : fmtDur(tpTimeSec(tp)),
        asDesignDescribesIt: stale ? undefined : tpRows(tp).map(function (r) { return r[0] + ': ' + r[1]; })
      };
    })
  };
}

// Everything Design's own checks say, without doing anything about it.
function aiWarnings(){
  var out = [], say = function (about, text) { out.push({about: about, warning: text}); };
  if (!(DOC.stock.t > 0)) say('Job setup', 'The material’s thickness isn’t set, so no depth is checked against it.');
  tpList().forEach(function (tp, i) {
    if (aiStale(tp)){
      say(tp.name, 'Its shapes or the material changed since it was worked out. Design works it out again before saving G-code; until then its depth isn’t checked here.');
      return;
    }
    tpCardWarnings(tp, i).forEach(function (w) { say(tp.name, w); });
    if (tp.exclude) say(tp.name, 'Unticked, so it isn’t in the saved G-code.');
  });
  (multiSheet() ? sheetList() : [null]).forEach(function (s) {
    if (s) DOC.activeSheet = s.id;                        // (the stand-in's)
    var about = s ? 'The drawing, ' + s.name : 'The drawing';
    var live = DOC.ents.filter(function (e) { return !e.con && !e.tp && entOnSheet(e); });
    if (camReady()) vecCheck(live.filter(function (e) { return e.t !== 'text'; }).map(function (e) { return e._id; })).concat(tpUncutIssues())
      .forEach(function (w) { say(about, w.text); });
    var off = live.filter(function (e) { return aiOffMaterial(entBBox(e)); }).length;
    if (off) say(about, off + (off === 1 ? ' shape is' : ' shapes are') + ' partly or wholly off the material.');
  });
  return {
    units: unitTag(), warnings: out, checksRan: camReady(),
    notChecked: 'These are Design’s own checks and no more. They don’t cover clamps and screws, how the material is held down, whether the feeds suit the bit and the wood, ' +
                'or whether the bit in the machine is the one named here. No warnings doesn’t mean it is safe to run: check Preview in wood and cut it in the air first.'
  };
}

// The notice in the header while an AI may read the drawing (the desktop app only). Clicking it turns that off.
(function () {
  var api = typeof window !== 'undefined' && window.desktop454 && window.desktop454.ai, badge = api && document.getElementById('aiBadge');
  if (!badge) return;
  function show(on){ badge.hidden = !on; }
  badge.addEventListener('click', function () {
    api.off().then(function () { toast('ok', 'AI access is off', 'Nothing can read this drawing now. File → AI access turns it on again.'); });
  });
  api.onChange(show);
  api.view().then(show);
})();
