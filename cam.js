/* ============================================================
   454 CAM — toolpaths.
   Builds on geom.js. Produces a list of moves; a separate writer turns those
   into G-code, so the toolpath can be checked without reading G-code.

   A move is {g:0|1, x, y, z, f} in millimetres, absolute, with f in mm/min.
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./geom.js'));
  else root.Cam = factory(root.Geom);
})(typeof self !== 'undefined' ? self : this, function (G) {
  'use strict';

  // ---- helpers ---------------------------------------------------------
  function loopLength(loop){
    var L = 0;
    for (var i = 0; i < loop.length; i++){
      var a = loop[i], b = loop[(i + 1) % loop.length];
      L += G.dist(a[0], a[1], b[0], b[1]);
    }
    return L;
  }
  // A point at a given distance along a closed loop.
  function pointAt(loop, dist){
    var L = loopLength(loop), n = loop.length;
    var d = ((dist % L) + L) % L, run = 0;
    for (var i = 0; i < n; i++){
      var a = loop[i], b = loop[(i + 1) % n], seg = G.dist(a[0], a[1], b[0], b[1]);
      if (run + seg >= d - 1e-9){
        var t = seg < 1e-12 ? 0 : (d - run) / seg;
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      }
      run += seg;
    }
    return loop[0].slice();
  }

  // The distances round a loop where something has to happen: every corner, plus anything the
  // caller adds (where a tab starts and ends, where a ramp finishes). Cutting the path at these
  // points is what makes tabs work in the middle of a long straight, where there is no corner.
  function passStations(loop, extra, maxStep){
    var L = loopLength(loop), stations = [0], run = 0;
    for (var i = 0; i < loop.length; i++){
      var a = loop[i], b = loop[(i + 1) % loop.length];
      run += G.dist(a[0], a[1], b[0], b[1]);
      stations.push(Math.min(run, L));
    }
    (extra || []).forEach(function (d) { stations.push(((d % L) + L) % L); });
    stations.push(L);
    stations.sort(function (x, y) { return x - y; });
    if (maxStep > 0){                                    // fill in long gaps, for a smooth ramp
      var filled = [stations[0]];
      for (var k = 1; k < stations.length; k++){
        var gap = stations[k] - stations[k - 1];
        if (gap > maxStep){
          var steps = Math.ceil(gap / maxStep);
          for (var j = 1; j < steps; j++) filled.push(stations[k - 1] + gap * j / steps);
        }
        filled.push(stations[k]);
      }
      stations = filled;
    }
    var out = [];
    stations.forEach(function (d) {
      if (!out.length || d - out[out.length - 1] > 1e-7) out.push(d);
    });
    return out;
  }

  // How far round a loop you have to go to reach the point nearest p. Used to put a tab that
  // was placed on the drawn outline onto the toolpath, which runs a cutter radius away from it.
  function distanceAlong(loop, px, py){
    var best = Infinity, at = 0, run = 0, n = loop.length;
    for (var i = 0; i < n; i++){
      var a = loop[i], b = loop[(i + 1) % n];
      var seg = G.dist(a[0], a[1], b[0], b[1]);
      var q = G.closestOnSeg(px, py, a[0], a[1], b[0], b[1]);
      var dd = G.dist(px, py, q[0], q[1]);
      if (dd < best){ best = dd; at = run + G.dist(a[0], a[1], q[0], q[1]); }
      run += seg;
    }
    return at;
  }
  // The same loop, starting at the point nearest p: the cut starts there instead of at the loop's first corner.
  function loopFromNearest(loop, px, py){
    var d = distanceAlong(loop, px, py), P = pointAt(loop, d), run = 0, n = loop.length;
    for (var i = 0; i < n; i++){
      var a = loop[i], b = loop[(i + 1) % n], seg = G.dist(a[0], a[1], b[0], b[1]);
      if (run + seg >= d - 1e-9 || i === n - 1){                 // P is on the edge a..b: P, b, ... round to a
        var out = [P].concat(loop.slice(i + 1), loop.slice(0, i + 1));
        return out.filter(function (q, k) { return k === 0 || G.dist(q[0], q[1], P[0], P[1]) > 1e-9; });
      }
      run += seg;
    }
    return loop;
  }
  // Tab positions spread evenly round a loop, as points: half a spacing along so none sits on
  // the seam where the tool enters.
  function evenTabPoints(loop, count){
    var out = [], L = loopLength(loop);
    for (var t = 0; t < count; t++){ var p = pointAt(loop, L * (t + 0.5) / count); out.push([p[0], p[1]]); }
    return out;
  }
  // The straight edges of a loop: runs of it that stay within 0.02 mm of a straight line (a line drawn in several
  // pieces is one edge; a curve, in short chords, is none). [{s, len, a, b}]: s is how far round the loop it starts.
  function straightEdges(loop){
    var n = loop.length, cum = [0], i;
    for (i = 0; i < n; i++){ var p = loop[i], q = loop[(i + 1) % n]; cum.push(cum[i] + G.dist(p[0], p[1], q[0], q[1])); }
    var L = cum[n];
    if (!(L > 0) || n < 3) return [];
    function straight(i0, j){                                  // loop[i0] .. loop[j] (j counted on past n) on one line
      var a = loop[i0 % n], b = loop[j % n], l = G.dist(a[0], a[1], b[0], b[1]);
      if (l < 1e-9) return false;
      for (var k = i0 + 1; k < j; k++){
        var c = loop[k % n];
        if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / l > 0.02) return false;
        if ((c[0] - a[0]) * (b[0] - a[0]) + (c[1] - a[1]) * (b[1] - a[1]) < 0) return false;   // doubling back
      }
      return true;
    }
    var runs = [], st = 0;
    while (st < n){
      var j = st + 1;
      while (j + 1 <= n && straight(st, j + 1)) j++;
      runs.push([st, j]);
      st = j;
    }
    // loop[0] may be part way along an edge (or where a straight runs smoothly into a curve): the last run and the
    // first are then one edge
    if (runs.length > 1 && straight(runs[runs.length - 1][0], runs[0][1] + n)){
      var last = runs.pop(); runs[0] = [last[0], runs[0][1] + n];
    }
    return runs.map(function (rn) {
      var A = loop[rn[0] % n], B = loop[rn[1] % n];
      return {s: cum[rn[0] % n], len: G.dist(A[0], A[1], B[0], B[1]), a: A, b: B};
    });
  }
  // Tab positions in the middles of straight edges (Clint, 2026-12-20: "putting tabs near the mid point of straight
  // vectors"): a tab on a corner holds least and is the hardest to clean up. An edge counts if each tab on it has
  // `clear` mm of straight either side of it (half the tab, the cutter's radius, and some to spare). Shared out
  // longest first: an edge that has k tabs is worth len / (k + 1) to the next one, so a rectangle's 4 go one to each
  // side and its 2 to the long sides; among edges worth the same, the one furthest round the loop from the tabs
  // already there. Tabs already placed (`have`) count on their edges and aren't moved. Several on one edge are
  // spread evenly along it. Where the edges that count are under half the outline (a circle, a curvy shape) or
  // can't take them all: spread evenly round, as before (evenTabPoints).
  function edgeTabPoints(loop, count, clear, have){
    have = have || [];
    if (!(count > 0)) return [];
    var L = loopLength(loop), edges = straightEdges(loop).filter(function (e) { return e.len >= 2 * clear; });
    var share = edges.reduce(function (t, e) { return t + e.len; }, 0);
    if (!edges.length || share < L / 2) return evenTabPoints(loop, count);
    var room = edges.map(function (e) { return Math.floor(e.len / (2 * clear) + 1e-9); });   // most tabs it can hold
    var on = edges.map(function () { return []; }), taken = [];       // on[k]: where along edge k its tabs are (mm)
    have.forEach(function (p) {
      var d = distanceAlong(loop, p[0], p[1]); taken.push(d);
      edges.forEach(function (e, k) { var u = ((d - e.s) % L + L) % L; if (u <= e.len) on[k].push(u); });
    });
    var add = edges.map(function () { return 0; });
    function round(a, b){ var x = Math.abs(a - b) % L; return Math.min(x, L - x); }
    for (var t = 0; t < count; t++){
      var best = -1, bestV = -1, bestFar = -1;
      for (var k = 0; k < edges.length; k++){
        var has = on[k].length + add[k];
        if (has + 1 > room[k]) continue;
        var v = edges[k].len / (has + 1), mid = edges[k].s + edges[k].len / 2;
        var far = taken.length ? Math.min.apply(null, taken.map(function (d) { return round(d, mid); })) : 0;
        if (v > bestV + 1e-6 || (Math.abs(v - bestV) <= 1e-6 && far > bestFar + 1e-6)){ best = k; bestV = v; bestFar = far; }
      }
      if (best < 0) return evenTabPoints(loop, count);              // more than the straight edges can take
      add[best]++; taken.push(edges[best].s + edges[best].len / 2);
    }
    var out = [];
    edges.forEach(function (e, k) {
      if (!add[k]) return;
      var m = on[k].length + add[k], slots = [];
      for (var i = 0; i < m; i++) slots.push(e.len * (i + 0.5) / m);
      on[k].forEach(function (u) {                                  // the slots nearest the tabs already there are theirs
        var bi = 0; slots.forEach(function (s, i) { if (Math.abs(s - u) < Math.abs(slots[bi] - u)) bi = i; });
        slots.splice(bi, 1);
      });
      slots.slice(0, add[k]).forEach(function (u) {
        var f = u / e.len; out.push([e.a[0] + (e.b[0] - e.a[0]) * f, e.a[1] + (e.b[1] - e.a[1]) * f]);
      });
    });
    return out;
  }

  // Which way round to travel. With a clockwise-turning cutter, climb milling puts the cutter's
  // motion and its rotation the same way at the material: that means clockwise round an outside
  // profile, and counter-clockwise inside a pocket or hole.
  function orient(loop, side, climb){
    var wantCCW = (side === 'inside') ? !!climb : !climb;
    return wantCCW ? G.ensureCCW(loop) : G.ensureCW(loop);
  }

  // ---- profile ---------------------------------------------------------
  // opts:
  //   outline   closed loop, [[x,y],...]
  //   side      'outside' | 'inside' | 'on'
  //   toolDia   cutter diameter, mm
  //   depth     total depth of cut, mm (positive, measured down from z0)
  //   z0        surface height (usually 0, the top of the stock)
  //   passDepth maximum cut per pass, mm
  //   stepFinal optional finishing allowance left on the wall, mm
  //   climb     true for climb milling
  //   safeZ     height for rapid moves
  //   feed, plunge  mm/min
  //   tabs      {count, length, thickness, shape} or null; shape 'flat' (the default) or '3d' (tapered);
  //             length is the wood left, along the middle of the cut
  //             (the cutter stays up over that and its radius either side)
  //   ramp      {length} to lead into each pass, or null for a straight plunge
  //   startAt   [x, y] or null: start each pass at the point on the path nearest this (else a corner, or with
  //             leads the middle of the longest edge)
  // How many passes it takes to reach a depth, each going passDepth deeper (the last one whatever is left).
  // A division can come out a hair over a whole number: 19.05 / 6.35 (3/4 in at 1/4 in a pass) is
  // 3.0000000000000004. Rounded up as it stood, that added a fourth pass which cut the last depth a second
  // time, taking nothing off. So a hair over doesn't count.
  function passCount(depth, passDepth){
    return Math.max(1, Math.ceil(depth / passDepth - 1e-9));
  }
  // The depth each pass reaches, in order: what the profiles and pockets below cut.
  function passDepths(depth, passDepth){
    var out = [];
    if (!(depth > 0) || !(passDepth > 0)) return out;
    for (var p = 1, n = passCount(depth, passDepth); p <= n; p++) out.push(Math.min(depth, passDepth * p));
    return out;
  }
  // RAMPS AT THE CUTTING FEED: a ramp's moves are made at the plunge rate, then sped up here, each move as fast as
  // the cutting feed allows while the bit still comes down no faster than the plunge rate (GRBL's F is the speed
  // along the move, so its downward part is F times the drop over the move's length). A ramp move that doesn't go
  // down goes at the feed; one straight down stays at the plunge rate; never slower than the plunge rate.
  // ramp.slow keeps the plunge rate throughout. Any other move that slopes down (down a 3D tab's side) is held
  // to the same limit. Whole mm/min, rounded down.
  function rampFeeds(moves, o){
    if (!(o.plunge > 0)) return moves;
    var fast = !!(o.ramp && o.ramp.length > 0 && !o.ramp.slow && o.feed > o.plunge), x, y, z;
    moves.forEach(function (m) {
      var nx = m.x !== undefined ? m.x : x, ny = m.y !== undefined ? m.y : y, nz = m.z !== undefined ? m.z : z;
      if (m.g === 1 && m.f !== undefined && (m.x !== undefined || m.y !== undefined) && x !== undefined && z !== undefined){
        var dxy = Math.hypot(nx - x, ny - y), dz = z - nz;
        if (dxy > 1e-9){
          var cap = dz > 1e-9 ? Math.max(o.plunge, Math.floor(o.plunge * Math.hypot(dxy, dz) / dz)) : Infinity;
          if (fast && m.f === o.plunge) m.f = Math.min(o.feed, cap);
          else if (m.f > cap) m.f = cap;
        }
      }
      x = nx; y = ny; z = nz;
    });
    return moves;
  }
  function profile(opts){
    var o = Object.assign({
      side: 'outside', toolDia: 3.175, depth: 3, z0: 0, passDepth: 1,
      climb: true, safeZ: 5, feed: 800, plunge: 300, stepFinal: 0,
      tabs: null, ramp: null, finishPass: false
    }, opts);
    // FINISHING: rough every pass leaving stepFinal on the wall, then take it off in one pass at full
    // depth. The cutter is barely loaded, so the wall comes out cleaner and truer. It drops straight
    // into the roughed slot (the allowance is thinner than the cutter), so no ramp is needed.
    if (o.finishPass && o.stepFinal > 0 && o.side !== 'on'){
      var rough = profile(Object.assign({}, o, {finishPass: false}));
      var fin = profile(Object.assign({}, o, {finishPass: false, stepFinal: 0, passDepth: o.depth, ramp: {length: 0}}));
      return Object.assign({}, rough, {moves: rough.moves.concat(fin.moves), finished: true, allowance: o.stepFinal});
    }

    var r = o.toolDia / 2;
    var d = o.side === 'on' ? 0 : (o.side === 'outside' ? r + o.stepFinal : -(r + o.stepFinal));
    // Pad the offset by the simplify tolerance, so straightening the path can never bring it
    // closer to the part than the cutter radius.
    var simp = o.tolerance === undefined ? 0.01 : o.tolerance;
    var dPad = d === 0 ? 0 : d + (d > 0 ? simp : -simp);
    var loops = (d === 0 ? [G.clean(o.outline)] : G.offsetLoop(o.outline, dPad))
                  .map(function (l) { return G.simplify(l, simp, true); })
                  .filter(function (l) { return l.length > 2; });
    if (!loops.length) return {moves: [], loops: 0, warning: 'the cutter is too big for this shape'};

    var moves = [], passes = passCount(o.depth, o.passDepth);
    var tabTops = [];

    // LEADS: sweep onto the line from the waste side and off it again, so no pass starts or stops
    // on the finished wall. Every lead point keeps the cutter clear of the part; in a tight hole the
    // lead shrinks, or is dropped if even a small one won't fit.
    var leadOn = o.lead && o.lead.type && o.lead.type !== 'none' && o.side !== 'on' && o.lead.size > 0;
    var partIdx = leadOn ? G.pathIndex(G.clean(o.outline), true) : null, clearNeed = Math.abs(dPad) - 0.002;
    function leadPoints(P, tx, ty, R, into){                 // into: true = lead-in (ends at P), false = lead-out (starts at P)
      partIdx.lastNear = null; partIdx.dist(P[0], P[1]);
      var Q = partIdx.lastNear; if (!Q) return null;
      var wx = P[0] - Q[0], wy = P[1] - Q[1], wl = Math.hypot(wx, wy); if (wl < 1e-9) return null;
      wx /= wl; wy /= wl;                                      // pointing into the waste
      var pts = [], k;
      if (o.lead.type === 'line'){
        var s2 = R / Math.SQRT2;
        pts = into ? [[P[0] + (wx - tx) * s2, P[1] + (wy - ty) * s2], P] : [P, [P[0] + (wx + tx) * s2, P[1] + (wy + ty) * s2]];
      } else {                                                 // a quarter circle, tangent to the path at P
        var cx = P[0] + wx * R, cy = P[1] + wy * R, n2 = 10;
        for (k = 0; k <= n2; k++){
          var th = (into ? (n2 - k) : k) / n2 * Math.PI / 2, sgn = into ? -1 : 1;
          pts.push([cx + R * (-wx * Math.cos(th) + sgn * tx * Math.sin(th)), cy + R * (-wy * Math.cos(th) + sgn * ty * Math.sin(th))]);
        }
      }
      for (k = 0; k < pts.length; k++) if (partIdx.dist(pts[k][0], pts[k][1]) < clearNeed) return null;   // would touch the part
      return pts;
    }
    function fitLead(P, tx, ty, into){                        // the full size, or smaller until it fits
      for (var R = o.lead.size, tries = 0; tries < 4; R /= 2, tries++){ var lp = leadPoints(P, tx, ty, R, into); if (lp) return lp; }
      return null;
    }
    var leadsDropped = 0;

    loops.forEach(function (raw) {
      var loop = orient(raw, o.side, o.climb);
      if (o.startAt) loop = loopFromNearest(loop, o.startAt[0], o.startAt[1]);   // chosen: start where it was clicked
      else if (leadOn){                                            // start mid-way along the longest edge, where the direction is clear
        var bi = 0, bl = -1;
        for (var i0 = 0; i0 < loop.length; i0++){ var a0 = loop[i0], b0 = loop[(i0 + 1) % loop.length], l0 = G.dist(a0[0], a0[1], b0[0], b0[1]); if (l0 > bl){ bl = l0; bi = i0; } }
        var A0 = loop[bi], B0 = loop[(bi + 1) % loop.length], mid = [(A0[0] + B0[0]) / 2, (A0[1] + B0[1]) / 2];
        // tabs go in the middles of straight edges (edgeTabPoints), so a tab is often just there: start in the middle
        // of the widest stretch of that edge clear of tabs instead, between two of them (Clint, 2026-12-20)
        if (o.tabs && o.tabs.length > 0 && o.tabs.at && o.tabs.at.length){
          var eS = 0; for (var i1 = 0; i1 < bi; i1++) eS += G.dist(loop[i1][0], loop[i1][1], loop[i1 + 1][0], loop[i1 + 1][1]);
          var LL = loopLength(loop), keep = o.tabs.length / 2 + r, cuts = [[0, bl]];
          o.tabs.at.forEach(function (pt) {
            var u = ((distanceAlong(loop, pt[0], pt[1]) - eS) % LL + LL) % LL;
            if (u > LL / 2) u -= LL;                                  // just before the edge: a negative distance along it
            cuts = cuts.reduce(function (acc, g) {
              if (u + keep <= g[0] || u - keep >= g[1]) acc.push(g);
              else { if (u - keep > g[0]) acc.push([g[0], u - keep]); if (u + keep < g[1]) acc.push([u + keep, g[1]]); }
              return acc;
            }, []);
          });
          var wide = null; cuts.forEach(function (g) { if (!wide || g[1] - g[0] > wide[1] - wide[0] + 1e-6) wide = g; });
          if (wide && wide[1] - wide[0] > 1e-6){
            var f0 = (wide[0] + wide[1]) / 2 / bl;
            mid = [A0[0] + (B0[0] - A0[0]) * f0, A0[1] + (B0[1] - A0[1]) * f0];
          }
        }
        loop = [mid].concat(loop.slice(bi + 1), loop.slice(0, bi + 1));
      }
      var L = loopLength(loop);
      var tabAt = [];
      if (o.tabs && o.tabs.length > 0){
        if (o.tabs.at && o.tabs.at.length){
          // placed by hand on the drawn outline: carry each one across to the toolpath
          o.tabs.at.forEach(function (pt) { tabAt.push(distanceAlong(loop, pt[0], pt[1])); });
        } else if (o.tabs.count > 0){
          for (var t = 0; t < o.tabs.count; t++) tabAt.push(L * (t + 0.5) / o.tabs.count);
        }
      }
      // LEADS AND TABS: a lead runs beside the path, through the same wood a tab near the start or the end is made
      // of. The height a whole lead has to stay at: the pass's, or the top of the highest tab it comes to. (Leads
      // used to go to the full depth whatever was there: a finishing pass starting at a tab cut it right off.)
      function leadZ(pts, z){
        if (!o.tabs || !tabAt.length) return z;
        var half = o.tabs.length / 2, top = o.z0 - Math.max(0, o.depth - o.tabs.thickness), floor = o.z0 - o.depth, best = z;
        for (var i = 1; i < pts.length; i++){
          var a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(G.dist(a[0], a[1], b[0], b[1]) / 0.1));
          for (var k = 0; k <= n; k++){
            var at = distanceAlong(loop, a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n);
            for (var ti = 0; ti < tabAt.length; ti++){
              var c = tabAt[ti], dd = Math.min(Math.abs(at - c), Math.abs(at - c - L), Math.abs(at - c + L));
              if (dd >= half + r - 1e-9) continue;
              best = Math.max(best, o.tabs.shape === '3d' && dd > r ? floor + (top - floor) * (1 - (dd - r) / half) : top);
            }
          }
        }
        return best;
      }
      var start = pointAt(loop, 0);
      var t0x = 0, t0y = 0;
      if (leadOn){ var nx0 = pointAt(loop, Math.min(0.05, L / 4)); t0x = nx0[0] - start[0]; t0y = nx0[1] - start[1]; var tl0 = Math.hypot(t0x, t0y) || 1; t0x /= tl0; t0y /= tl0; }
      var rampAny = o.ramp && o.ramp.length > 0;
      var leadIn = leadOn && !rampAny ? fitLead(start, t0x, t0y, true) : null;   // with a ramp the entry is already gradual
      if (leadOn && !rampAny && !leadIn) leadsDropped++;
      moves.push({g: 0, z: o.safeZ});
      moves.push({g: 0, x: (leadIn ? leadIn[0] : start)[0], y: (leadIn ? leadIn[0] : start)[1]});

      for (var p = 1; p <= passes; p++){
        var z = o.z0 - Math.min(o.depth, o.passDepth * p);
        var prevZ = o.z0 - Math.min(o.depth, o.passDepth * (p - 1));
        var tabZ = o.tabs ? o.z0 - Math.max(0, o.depth - o.tabs.thickness) : -Infinity;
        var cutTabs = !!(o.tabs && tabAt.length && z < tabZ - 1e-9);
        var rampLen = o.ramp && o.ramp.length > 0 ? Math.min(o.ramp.length, L) : 0;
        // A tab's length is the wood it leaves, measured along the middle of the cut. The cutter reaches its
        // radius past its centre either side, so it stays up over the length and its radius more at each end.
        // (It used to stay up over just the length: a 4 mm tab with a 6.35 mm cutter left two slivers.)
        var tHalf = o.tabs ? o.tabs.length / 2 : 0, tUp = tHalf + r;
        // 3D (tapered) tabs: a triangle of wood, the cut's floor at a tab's ends rising to its full height at
        // its middle. The cutter holds the full height for its radius either side of the middle, then comes
        // down the slope: the higher of that and the pass depth.
        var tri = !!(o.tabs && o.tabs.shape === '3d'), zFloor = o.z0 - o.depth;
        function tabTopAt(dist){                        // the cutter's height over a 3D tab at this distance along the path
          if (!cutTabs) return -Infinity;
          var best = -Infinity;
          for (var ti = 0; ti < tabAt.length; ti++){
            var c = tabAt[ti], dd = Math.min(Math.abs(dist - c), Math.abs(dist - c - L), Math.abs(dist - c + L));
            if (dd <= r) best = Math.max(best, tabZ);
            else if (dd < tUp) best = Math.max(best, zFloor + (tabZ - zFloor) * (1 - (dd - r) / tHalf));
          }
          return best;
        }

        // everywhere the path has to be cut: tab edges, the end of the ramp, and enough points
        // along the ramp for it to be a ramp rather than one long move
        var extra = [];
        if (cutTabs) tabAt.forEach(function (c) {
          extra.push(c - tUp); extra.push(c + tUp);
          if (tri){                                     // its top, and where this pass meets its slopes: exact
            extra.push(c - r); extra.push(c); extra.push(c + r);
            if (z > zFloor + 1e-9){ var k = r + tHalf * (1 - (z - zFloor) / (tabZ - zFloor)); if (k > r + 1e-6){ extra.push(c - k); extra.push(c + k); } }
          }
        });
        if (rampLen > 0) extra.push(rampLen);
        var stations = passStations(loop, extra, rampLen > 0 ? Math.max(0.5, rampLen / 12) : 0);

        function inTabAt(dist){
          if (!cutTabs) return false;
          for (var ti = 0; ti < tabAt.length; ti++){
            var c = tabAt[ti];
            var dd = Math.min(Math.abs(dist - c), Math.abs(dist - c - L), Math.abs(dist - c + L));
            if (dd <= tUp - 1e-9) return true;
          }
          return false;
        }

        // down at the start: never into a tab that's there (to its top, and across it from there)
        var zIn = Math.max(z, cutTabs ? (tri ? tabTopAt(0) : (inTabAt(0) ? tabZ : -Infinity)) : -Infinity);
        var leadNow = p === 1 && leadIn && rampLen === 0, zLead = leadNow ? leadZ(leadIn, zIn) : zIn;
        if (rampLen === 0) moves.push({g: 1, z: zLead, f: o.plunge});
        if (leadNow){
          for (var li0 = 1; li0 < leadIn.length; li0++) moves.push({g: 1, x: leadIn[li0][0], y: leadIn[li0][1], z: zLead, f: o.feed});
          if (zLead > zIn + 1e-9) moves.push({g: 1, x: start[0], y: start[1], z: zIn, f: o.plunge});   // over the tab: now down
        }
        // Tabs: step straight up at a tab's leading edge, cross it at tab height, and straight down
        // at its trailing edge. (The height used to be attached to the END of the move crossing into
        // a tab, so the cutter climbed gradually across it: a wedge, full thickness at one end and
        // cut right through at the other.)
        var zNow = rampLen > 0 ? prevZ : zIn;
        function toStation(si2, zWant, feed){
          var pt2 = pointAt(loop, stations[si2]);
          if (Math.abs(zWant - zNow) > 1e-9){
            var pv2 = pointAt(loop, stations[si2 - 1]);            // change height at the edge itself
            moves.push({g: 1, x: pv2[0], y: pv2[1], z: zWant, f: zWant < zNow ? o.plunge : o.feed});
          }
          moves.push({g: 1, x: pt2[0], y: pt2[1], z: zWant, f: feed});
          zNow = zWant;
        }
        for (var si = 1; si < stations.length; si++){
          var d0 = stations[si];
          if (rampLen > 0 && d0 <= rampLen + 1e-9){
            // down the ramp, but never below a tab's top inside the tab: straight up at its near edge,
            // across at tab height, and down again after it (the ramp used to ignore tabs and nick them; its last
            // stretch still did, sloping up into a tab that began there)
            var rampZ = function (dd) { return dd >= rampLen - 1e-9 ? z : prevZ + (z - prevZ) * (dd / rampLen); };
            var inT = cutTabs && inTabAt((stations[si] + stations[si - 1]) / 2);
            var zStart = tri ? Math.max(rampZ(stations[si - 1]), tabTopAt(stations[si - 1])) : inT ? Math.max(rampZ(stations[si - 1]), tabZ) : rampZ(stations[si - 1]);
            var zr = tri ? Math.max(rampZ(d0), tabTopAt(d0)) : inT ? Math.max(rampZ(d0), tabZ) : rampZ(d0), pr0 = pointAt(loop, d0);
            if (Math.abs(zStart - zNow) > 1e-9){
              var pe = pointAt(loop, stations[si - 1]);
              moves.push({g: 1, x: pe[0], y: pe[1], z: zStart, f: zStart < zNow ? o.plunge : o.feed}); zNow = zStart;
            }
            moves.push({g: 1, x: pr0[0], y: pr0[1], z: zr, f: o.plunge}); zNow = zr;
            continue;
          }
          if (tri){                                     // along a 3D tab's slope: straight to the height at the next station
            var ptT = pointAt(loop, d0), zT = Math.max(z, tabTopAt(d0));
            moves.push({g: 1, x: ptT[0], y: ptT[1], z: zT, f: o.feed}); zNow = zT;
            continue;
          }
          toStation(si, inTabAt((stations[si] + stations[si - 1]) / 2) ? tabZ : z, o.feed);
        }
        // Between passes the cutter keeps going: the lap ends back at the start at this pass's depth, and the
        // next pass ramps down from there as it carries on round, through the stretch this pass ramped (so
        // that stretch is cut deeper anyway). Only the last pass leaves its ramp on a slope, so only the last
        // pass goes round past the start and cuts that stretch again at full depth: without it a through-cut
        // leaves a sloping web holding the part. (Every pass used to recut it and then drive back along it to
        // the start, so the cutter went forward, back and forward again at each pass.)
        if (rampLen > 0 && p === passes){
          for (var so = 1; so < stations.length && stations[so - 1] < rampLen - 1e-9; so++){
            var zz2 = tri ? Math.max(z, tabTopAt(stations[so])) : inTabAt((stations[so] + stations[so - 1]) / 2) ? tabZ : z;
            var pvx = pointAt(loop, stations[so - 1]), ppx = pointAt(loop, stations[so]);
            if (!tri && Math.abs(zz2 - zNow) > 1e-9) moves.push({g: 1, x: pvx[0], y: pvx[1], z: zz2, f: zz2 < zNow ? o.plunge : o.feed});
            moves.push({g: 1, x: ppx[0], y: ppx[1], z: zz2, f: o.feed}); zNow = zz2;
          }
        }
      }
      if (leadOn){
        var lastM = null; for (var lm = moves.length - 1; lm >= 0; lm--) if (moves[lm].x !== undefined){ lastM = moves[lm]; break; }
        if (lastM){
          var endP = [lastM.x, lastM.y], dEnd = distanceAlong(loop, endP[0], endP[1]);
          var nxE = pointAt(loop, (dEnd + 0.05) % L), txE = nxE[0] - endP[0], tyE = nxE[1] - endP[1], tlE = Math.hypot(txE, tyE) || 1;
          var lo = fitLead(endP, txE / tlE, tyE / tlE, false);
          var zEnd = lastM.z !== undefined ? lastM.z : o.z0 - o.depth;
          var zOut = lo ? leadZ(lo, zEnd) : zEnd;
          if (zOut > zEnd + 1e-9) moves.push({g: 1, x: endP[0], y: endP[1], z: zOut, f: o.feed});   // up first, over a tab
          if (lo) for (var lk = 1; lk < lo.length; lk++) moves.push({g: 1, x: lo[lk][0], y: lo[lk][1], z: zOut, f: o.feed});
          else leadsDropped++;
        }
      }
      moves.push({g: 0, z: o.safeZ});
    });

    return {
      moves: rampFeeds(moves, o), loops: loops.length, passes: passes, leadsDropped: leadsDropped,
      depth: o.depth, tabs: o.tabs ? (o.tabs.at ? o.tabs.at.length : o.tabs.count * loops.length) : 0
    };
  }

  // For each grid point of a distance field, the furthest from the walls of anything within nb cells of it (a
  // square of cells, so a little further on the diagonals), looking only at the cells from (x0, y0) to (x1, y1).
  // It answers "is there anywhere deeper into the shape near here?", which is how the middle of a narrow part is told
  // from a place the next ring or line in will reach.
  function topWithin(F, nb, x0, y0, x1, y1){
    var w = F.w, d = F.d, top = new Float32Array(w * F.h), row = new Float32Array(w), col = new Float32Array(F.h), x, y, k, m;
    for (y = y0; y <= y1; y++){
      for (x = x0; x <= x1; x++){ m = -Infinity; for (k = Math.max(x0, x - nb); k <= Math.min(x1, x + nb); k++) if (d[y * w + k] > m) m = d[y * w + k]; row[x] = m; }
      for (x = x0; x <= x1; x++) top[y * w + x] = row[x];
    }
    for (x = x0; x <= x1; x++){
      for (y = y0; y <= y1; y++){ m = -Infinity; for (k = Math.max(y0, y - nb); k <= Math.min(y1, y + nb); k++) if (top[k * w + x] > m) m = top[k * w + x]; col[y] = m; }
      for (y = y0; y <= y1; y++) top[y * w + x] = col[y];
    }
    return top;
  }

  // ---- pocketing -------------------------------------------------------
  // Clear everything inside `outline`, leaving any `islands` standing, down to depth.
  //
  // Rings are taken from a distance field, which is what lets rings from the wall and rings round
  // an island merge naturally as they grow. Each ring point is then nudged to exactly the right
  // distance from the nearest wall, so the finished walls are true.
  //
  // opts: outline, islands [], toolDia, stepover (mm), depth, passDepth, z0, safeZ, feed, plunge,
  //       climb, ramp {length}, rest {toolDia, level}
  //
  // rest: clean up after a larger cutter that has already pocketed the same outline to the same depth, its
  // centre kept `level` from the walls (its radius, the tolerance, and any allowance it left). It cleared
  // everything within its radius of where its centre could go; what's left is the corners it couldn't get
  // into and the parts too narrow for it. This cutter's usual rings are kept only where it would touch that,
  // so it goes only where it's needed. Leftovers thinner than about the grid's accuracy are ignored.
  function pocket(opts){
    var o = Object.assign({islands: [], toolDia: 3.175, stepover: 1.2, depth: 3, passDepth: 1, z0: 0,
                           safeZ: 5, feed: 800, plunge: 300, climb: true, ramp: {length: 8}}, opts);
    var r = o.toolDia / 2, step = Math.min(o.stepover, o.toolDia * 0.95);
    var bounds = [G.ensureCCW(G.clean(o.outline))].concat(o.islands.map(function (l) { return G.ensureCW(G.clean(l)); }));
    var res = Math.max(0.03, Math.min(0.1, step / 6));
    var F = G.distanceField(bounds, res, r);
    var maxD = 0;
    for (var i = 0; i < F.d.length; i++) if (F.d[i] > maxD) maxD = F.d[i];
    if (maxD < r + (o.tolerance === undefined ? 0.01 : o.tolerance) + (o.allowance > 0 ? o.allowance : 0)) return {moves: [], warning: 'the cutter is too big for this pocket', rings: 0};

    // Levels from the wall pass inward; a last small ring if the middle would otherwise be missed.
    // The wall ring sits the flattening tolerance further out than the radius: curves arrive as
    // straight segments that fall short of the true curve by up to that much, and the cutter
    // must clear the true curve, not the flats.
    var tol = o.tolerance === undefined ? 0.01 : o.tolerance;
    var allow = o.allowance > 0 ? o.allowance : 0;          // left on the walls for a finishing pass
    var levels = [r + tol + allow];
    for (var L = r + tol + allow + step; L < maxD - res; L += step) levels.push(L);
    var last = levels[levels.length - 1];
    if (maxD - last > r * 0.75) levels.push(Math.max(r + tol + allow, maxD - r * 0.5));

    var idx = bounds.map(function (b) { return G.pathIndex(b, true); });
    // The nearest point on any wall. `near` is about how far that is (a ring's level): walls whose whole box is
    // further away than that can't hold it, and measuring to every island every time is what made a pocket with
    // lettering in it take 17 seconds. The first look goes only that far, plus the slack an index can miss by
    // (two of its cells); if what it finds is within `near`, it's the answer the full look would give. If not,
    // the full look is done, as before.
    var farCap = Math.max(r, maxD) * 2, missBy = 0;
    idx.forEach(function (ix) { if (ix.cell > missBy) missBy = ix.cell; });
    function nearestWall(px, py, near){
      var caps = near > 0 && near + res * 4 + missBy * 2 < farCap ? [near + res * 4 + missBy * 2, farCap] : [farCap];
      for (var c = 0; c < caps.length; c++){
        var best = Infinity, bp = null;
        for (var t = 0; t < idx.length; t++){
          idx[t].lastNear = null;
          var d = idx[t].dist(px, py, caps[c]);
          if (d < best && idx[t].lastNear){ best = d; bp = idx[t].lastNear; }
        }
        if (c === caps.length - 1 || (bp && best <= near + res * 4)) break;
      }
      return {d: best, p: bp};
    }
    function sample(px, py){                           // the field between grid points
      var gx = (px - F.x0) / res, gy = (py - F.y0) / res;
      var x0 = Math.max(0, Math.min(F.w - 2, Math.floor(gx))), y0 = Math.max(0, Math.min(F.h - 2, Math.floor(gy)));
      var tx = gx - x0, ty = gy - y0, w = F.w, d = F.d;
      return (d[y0*w+x0]*(1-tx) + d[y0*w+x0+1]*tx) * (1-ty) + (d[(y0+1)*w+x0]*(1-tx) + d[(y0+1)*w+x0+1]*tx) * ty;
    }
    // Make a ring run so the uncut material is on the cutter's right for climb milling (left for
    // conventional), and put every point exactly `level` from the nearest wall.
    function prepare(loop, level){
      var snapped = loop.map(function (p) {
        var nw = nearestWall(p[0], p[1], level);
        if (!nw.p || nw.d < 1e-9) return p;
        var k = level / nw.d;
        return [nw.p[0] + (p[0] - nw.p[0]) * k, nw.p[1] + (p[1] - nw.p[1]) * k];
      });
      snapped = G.simplify(G.clean(snapped), 0.005, true);
      if (snapped.length < 3) return null;
      var a = snapped[0], b = snapped[1], dx = b[0] - a[0], dy = b[1] - a[1], L2 = Math.hypot(dx, dy) || 1;
      var mx = (a[0] + b[0]) / 2 + (dy / L2) * res * 2, my = (a[1] + b[1]) / 2 - (dx / L2) * res * 2;   // just to the right
      var materialOnRight = sample(mx, my) < level;
      if (materialOnRight !== !!o.climb) snapped.reverse();
      return snapped;
    }

    var raster0 = o.strategy === 'raster';
    var ringsByLevel = levels.map(function (lv) {
      return G.isoLoops(F, lv).map(function (l) { return prepare(l, lv); }).filter(Boolean);
    });
    // REST: the larger cutter's leftovers, and which stretches of these rings reach them
    var restRuns = null, restLeft = 0;
    if (o.rest && o.rest.toolDia > 0){
      var N = F.w * F.h, Rb = o.rest.toolDia / 2, slack = res * 1.5;
      var reach = new Float64Array(N);                   // squared distance to where the larger cutter's centre went
      for (var q0 = 0; q0 < N; q0++) reach[q0] = F.d[q0] >= o.rest.level ? 0 : 1e20;
      G.edt2(reach, F.w, F.h, res);
      var left = new Float64Array(N);                    // squared distance to material it left
      for (var q1 = 0; q1 < N; q1++){
        var isLeft = F.d[q1] > 0 && Math.sqrt(reach[q1]) > Rb + tol + slack;
        left[q1] = isLeft ? 0 : 1e20;
        if (isLeft) restLeft++;
      }
      G.edt2(left, F.w, F.h, res);
      var needAt = function (px, py){                    // would this cutter, centred here, touch any of it?
        var gx = Math.round((px - F.x0) / res), gy = Math.round((py - F.y0) / res);
        if (gx < 0 || gy < 0 || gx >= F.w || gy >= F.h) return true;
        return left[gy * F.w + gx] <= (r + res * 2) * (r + res * 2);
      };
      restRuns = ringsByLevel.map(function (rings) {
        var out = [];
        rings.forEach(function (ring) {
          var n = ring.length, need = ring.map(function (p) { return needAt(p[0], p[1]); });
          var grown = need.map(function (v, i) { return v || need[(i + 1) % n] || need[(i + n - 1) % n]; });   // a point either side
          if (grown.every(Boolean)){ out.push({pts: ring, closed: true}); return; }
          var s0 = grown.indexOf(false);
          var run = null;
          for (var k = 1; k <= n; k++){
            var i = (s0 + k) % n;
            if (grown[i]){ if (!run) run = []; run.push(ring[i]); }
            else if (run){ if (run.length >= 2) out.push({pts: run, closed: false}); run = null; }
          }
          if (run && run.length >= 2) out.push({pts: run, closed: false});
        });
        return out;
      });
    }
    // MIDDLES: with a stepover of more than half the cutter, the rings from two sides of a channel can fail to meet.
    // A ring clears a cutter's radius either side of itself. Where a channel's middle is more than a radius past
    // one ring, and not far enough for the next ring in to exist there, a strip was left standing down the
    // middle: a fraction of a millimetre wide, the full depth of the pocket. (A stepover of half the cutter or less
    // can't do it: the next ring in is never more than a radius on.) So, after each ring, a stretch of ring 0.9 of
    // a radius further in is cut wherever there is no next ring within half a radius to do the job. It reaches
    // 1.9 radii past its ring, which is as far as the widest stepover goes.
    var midRuns = [];
    if (!raster0 && !(o.rest && o.rest.toolDia > 0) && step > r + 1e-9){
      var mN = F.w * F.h, mTop = topWithin(F, Math.max(1, Math.round(r * 0.5 / res)), 0, 0, F.w - 1, F.h - 1), mMask = new Uint8Array(mN);
      levels.forEach(function (lv, li) {
        var next = li + 1 < levels.length ? levels[li + 1] : Infinity, anyM = false;
        if (next - lv <= r + 1e-9) return;                  // (the last ring but one can be closer to the last than a stepover)
        for (var mc = 0; mc < mN; mc++){ var isM = F.d[mc] > lv && mTop[mc] < next; mMask[mc] = isM ? 1 : 0; if (isM) anyM = true; }
        if (!anyM) return;
        G.isoRuns(F, lv + r * 0.9, mMask).forEach(function (rn) {
          var pts = G.simplify(rn.pts, 0.01, rn.closed);
          if (pts.length >= 2) midRuns.push({pts: pts, closed: rn.closed && pts.length > 2});
        });
      });
    }
    var ringCount = ringsByLevel.reduce(function (s2, a2) { return s2 + a2.length; }, 0);

    var moves = [], passes = passCount(o.depth, o.passDepth), here = null;
    var clear = o.z0 + 1;                               // just above the surface, for short hops
    moves.push({g: 0, z: o.safeZ});
    function rotateTo(loop, p){                         // start the ring where we already are
      var bi = 0, bd = Infinity;
      for (var i2 = 0; i2 < loop.length; i2++){ var d2 = G.dist(p[0], p[1], loop[i2][0], loop[i2][1]); if (d2 < bd){ bd = d2; bi = i2; } }
      return loop.slice(bi).concat(loop.slice(0, bi));
    }
    // Can the cutter feed straight across? Every 0.2 mm of the move must keep the full cutter radius
    // (plus the flattening tolerance) from every wall, within the distance map's accuracy. (It used
    // to sample 10 points and allow a sixth of the stepover, which let raster links skim islands.)
    function linkInside(a, b){
      var L = G.dist(a[0], a[1], b[0], b[1]);
      if (L > o.toolDia * 1.2) return false;
      var n = Math.max(2, Math.ceil(L / 0.2));
      for (var i = 0; i <= n; i++){
        var t = i / n;
        if (sample(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) < r + tol - 0.02) return false;
      }
      return true;
    }
    // RASTER: parallel lines at the chosen angle, clipped to where the cutter's centre may go (the
    // same exact boundary as the wall pass, so islands and narrow necks behave the same), then the
    // wall pass to clean up the edges. Computed once; the same pattern runs at every depth.
    var raster = o.strategy === 'raster', rasterSegs = [];
    if (raster){
      var th = (o.rasterAngle || 0) * Math.PI / 180, cs = Math.cos(th), sn = Math.sin(th);
      var rot = function (q) { return [q[0] * cs + q[1] * sn, -q[0] * sn + q[1] * cs]; };
      var unrot = function (x, y) { return [x * cs - y * sn, x * sn + y * cs]; };
      var walls = ringsByLevel[0].map(function (l) { return l.map(rot); });
      var ymin = Infinity, ymax = -Infinity;
      walls.forEach(function (l) { l.forEach(function (q) { if (q[1] < ymin) ymin = q[1]; if (q[1] > ymax) ymax = q[1]; }); });
      var nLines = Math.max(1, Math.ceil((ymax - ymin) / step));
      var gap = (ymax - ymin) / nLines;                  // evenly spread, never wider than the stepover
      for (var ln = 0; ln < nLines; ln++){
        var y = ymin + gap * (ln + 0.5), xs = [];
        walls.forEach(function (l) {
          for (var e = 0; e < l.length; e++){
            var A = l[e], B = l[(e + 1) % l.length];
            if ((A[1] > y) !== (B[1] > y)) xs.push(A[0] + (y - A[1]) * (B[0] - A[0]) / (B[1] - A[1]));
          }
        });
        xs.sort(function (a, b) { return a - b; });
        for (var q2 = 0; q2 + 1 < xs.length; q2 += 2){
          if (xs[q2 + 1] - xs[q2] < 1e-3) continue;
          rasterSegs.push([unrot(xs[q2], y), unrot(xs[q2 + 1], y)]);
        }
      }
    }
    // a ramp that walks back and forth along a line, ending where it began at the new depth
    function rampOn(a, b, fromZ, toZ){
      var L = G.dist(a[0], a[1], b[0], b[1]), rl = o.ramp && o.ramp.length > 0 ? o.ramp.length : 0;
      if (rl <= 0 || L < 0.2){ moves.push({g: 1, z: toZ, f: o.plunge}); return; }
      var leg = Math.min(L, Math.max(rl / 2, 0.5)), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      var n = Math.max(2, Math.ceil(rl / leg)); if (n % 2) n++;
      for (var i = 1; i <= n; i++){
        var out = i % 2 === 1, zz = fromZ + (toZ - fromZ) * i / n;
        moves.push({g: 1, x: out ? a[0] + ux * leg : a[0], y: out ? a[1] + uy * leg : a[1], z: zz, f: o.plunge});
      }
    }
    for (var p = 1; p <= passes; p++){
      var z = o.z0 - Math.min(o.depth, o.passDepth * p), prevZ = o.z0 - Math.min(o.depth, o.passDepth * (p - 1));
      var entered = false;
      if (restRuns){                                     // only the stretches that reach what was left
        for (var lr = restRuns.length - 1; lr >= 0; lr--){
          var runs = restRuns[lr].slice();
          while (runs.length){
            var fromR = here || runs[0].pts[0], bR = 0, bdR = Infinity;
            runs.forEach(function (rn, kk) { var dd = G.dist(fromR[0], fromR[1], rn.pts[0][0], rn.pts[0][1]); if (dd < bdR){ bdR = dd; bR = kk; } });
            var rn = runs.splice(bR, 1)[0], pts = rn.closed ? rotateTo(rn.pts, fromR).concat([null]) : rn.pts.slice();
            if (rn.closed) pts[pts.length - 1] = pts[0];
            moves.push({g: 0, z: entered ? clear : o.safeZ});
            moves.push({g: 0, x: pts[0][0], y: pts[0][1]});
            moves.push({g: 0, z: prevZ + 0.5 < clear ? prevZ + 0.5 : clear});
            moves.push({g: 1, z: prevZ, f: o.plunge});
            rampOn(pts[0], pts[1], prevZ, z);
            entered = true;
            for (var kr = 1; kr < pts.length; kr++) moves.push({g: 1, x: pts[kr][0], y: pts[kr][1], z: z, f: o.feed});
            here = pts[pts.length - 1];
          }
        }
        moves.push({g: 0, z: clear});
        continue;
      }
      if (midRuns.length){                               // the middles the rings would miss, first: nearest next
        var mids = midRuns.slice();
        while (mids.length){
          var fromM = here || mids[0].pts[0], bM = 0, bdM = Infinity, endM = 0;
          mids.forEach(function (rn, kk) {
            var e0 = rn.pts[0], e1 = rn.pts[rn.pts.length - 1], dm0 = G.dist(fromM[0], fromM[1], e0[0], e0[1]), dm1 = rn.closed ? Infinity : G.dist(fromM[0], fromM[1], e1[0], e1[1]);
            if (dm0 < bdM){ bdM = dm0; bM = kk; endM = 0; }
            if (dm1 < bdM){ bdM = dm1; bM = kk; endM = 1; }
          });
          var mr = mids.splice(bM, 1)[0], mp = mr.closed ? rotateTo(mr.pts, fromM) : endM ? mr.pts.slice().reverse() : mr.pts.slice();
          if (mr.closed) mp.push(mp[0]);
          moves.push({g: 0, z: entered ? clear : o.safeZ});
          moves.push({g: 0, x: mp[0][0], y: mp[0][1]});
          moves.push({g: 0, z: prevZ + 0.5 < clear ? prevZ + 0.5 : clear});
          moves.push({g: 1, z: prevZ, f: o.plunge});
          rampOn(mp[0], mp[1], prevZ, z);
          entered = true;
          for (var km = 1; km < mp.length; km++) moves.push({g: 1, x: mp[km][0], y: mp[km][1], z: z, f: o.feed});
          here = mp[mp.length - 1];
        }
      }
      if (raster){
        var todo = rasterSegs.slice();
        while (todo.length){
          var from0 = here || todo[0][0], bi0 = 0, bd0 = Infinity, flip = false;
          todo.forEach(function (sg, k) {
            var d0 = G.dist(from0[0], from0[1], sg[0][0], sg[0][1]), d1 = G.dist(from0[0], from0[1], sg[1][0], sg[1][1]);
            if (d0 < bd0){ bd0 = d0; bi0 = k; flip = false; }
            if (d1 < bd0){ bd0 = d1; bi0 = k; flip = true; }
          });
          var sgm = todo.splice(bi0, 1)[0], a0 = flip ? sgm[1] : sgm[0], b0 = flip ? sgm[0] : sgm[1];
          if (entered && here && linkInside(here, a0)) moves.push({g: 1, x: a0[0], y: a0[1], z: z, f: o.feed});
          else {
            moves.push({g: 0, z: entered ? clear : o.safeZ});
            moves.push({g: 0, x: a0[0], y: a0[1]});
            moves.push({g: 0, z: prevZ + 0.5 < clear ? prevZ + 0.5 : clear});
            moves.push({g: 1, z: prevZ, f: o.plunge});
            rampOn(a0, b0, prevZ, z);
            entered = true;
          }
          moves.push({g: 1, x: b0[0], y: b0[1], z: z, f: o.feed});
          here = b0;
        }
      }
      for (var li = raster ? 0 : levels.length - 1; li >= 0; li--){  // middle first, wall last (raster: just the wall)
        var rings = ringsByLevel[li].slice();
        while (rings.length){
          var from = here || rings[0][0], bi2 = 0, bd2 = Infinity;
          rings.forEach(function (rg, k3) { var q = rotateTo(rg, from)[0], d3 = G.dist(from[0], from[1], q[0], q[1]); if (d3 < bd2){ bd2 = d3; bi2 = k3; } });
          var ring = rotateTo(rings.splice(bi2, 1)[0], from);
          ring.push(ring[0]);                             // close it
          var start = ring[0];
          if (entered && here && linkInside(here, start)){
            moves.push({g: 1, x: start[0], y: start[1], z: z, f: o.feed});
          } else {
            // lift, move over, and ramp back down along the ring from the depth already cleared
            moves.push({g: 0, z: entered ? clear : o.safeZ});
            moves.push({g: 0, x: start[0], y: start[1]});
            moves.push({g: 0, z: prevZ + 0.5 < clear ? prevZ + 0.5 : clear});
            var rampLen = o.ramp && o.ramp.length > 0 ? o.ramp.length : 0, run = 0, rampEnd = 0;
            if (rampLen > 0){
              for (var k4 = 1; k4 < ring.length && run < rampLen; k4++){
                run += G.dist(ring[k4 - 1][0], ring[k4 - 1][1], ring[k4][0], ring[k4][1]);
                var f4 = Math.min(1, run / rampLen);
                moves.push({g: 1, x: ring[k4][0], y: ring[k4][1], z: prevZ + (z - prevZ) * f4, f: o.plunge});
                rampEnd = k4;
              }
              if (run < rampLen){ moves.push({g: 1, z: z, f: o.plunge}); rampEnd = ring.length - 1; }  // ring shorter than the ramp
            } else moves.push({g: 1, z: z, f: o.plunge});
            entered = true;
            // on round from where the ramp ended, then over the ramped stretch again at full depth,
            // following the ring rather than cutting straight back across it
            for (var k6 = rampEnd + 1; k6 < ring.length; k6++) moves.push({g: 1, x: ring[k6][0], y: ring[k6][1], z: z, f: o.feed});
            for (var k7 = 1; k7 <= rampEnd && k7 < ring.length; k7++) moves.push({g: 1, x: ring[k7][0], y: ring[k7][1], z: z, f: o.feed});
            here = ring[Math.min(rampEnd, ring.length - 1)];
            continue;
          }
          for (var k5 = 1; k5 < ring.length; k5++) moves.push({g: 1, x: ring[k5][0], y: ring[k5][1], z: z, f: o.feed});
          here = ring[ring.length - 1];
        }
      }
      moves.push({g: 0, z: clear});
    }
    // the finishing pass: round the true walls once, at full depth, into the already-cleared pocket
    if (allow > 0 && o.finishPass){
      var zf = o.z0 - o.depth;
      G.isoLoops(F, r + tol).map(function (l) { return prepare(l, r + tol); }).filter(Boolean).forEach(function (ring) {
        var rg = here ? rotateTo(ring, here) : ring;
        rg = rg.concat([rg[0]]);
        moves.push({g: 0, z: clear});
        moves.push({g: 0, x: rg[0][0], y: rg[0][1]});
        moves.push({g: 1, z: zf, f: o.plunge});
        for (var kf = 1; kf < rg.length; kf++) moves.push({g: 1, x: rg[kf][0], y: rg[kf][1], z: zf, f: o.feed});
        here = rg[rg.length - 1];
      });
      moves.push({g: 0, z: clear});
    }
    moves.push({g: 0, z: o.safeZ});
    return {moves: rampFeeds(moves, o), rings: raster ? ringsByLevel[0].length : ringCount, rasterLines: rasterSegs.length, passes: passes, depth: o.depth, levels: levels.length, maxDepthInside: maxD, middles: midRuns.length,
            restRuns: restRuns ? restRuns.reduce(function (s3, a3) { return s3 + a3.length; }, 0) : undefined, restLeft: restRuns ? restLeft * res * res : undefined};
  }

  // ---- V-carving -------------------------------------------------------
  // The shape of a V-bit or a tapered ball nose: a cone (half angle `half`, radians) ending in a flat tip `tip`
  // wide, or in a ball of radius `tipR` that the cone runs into smoothly. Both answers are measured from the tip:
  //   rise(r):  how far above its tip the bit's side is, r from its axis
  //   reach(d): how far from its axis the bit's side is, d above its tip (the inverse of rise)
  // A flat tip: rise = (r - tip/2) / tan(half) beyond the tip. A ball: on the ball, rise = R - sqrt(R^2 - r^2), up to
  // where the cone meets it, at r = R cos(half), R (1 - sin(half)) up; the cone from there on. A V-bit's sides meet
  // the walls where rise(r) is the depth below where the carve starts, r being the shape's half width there.
  function vbitShape(o){
    var half = (o.angle || 60) / 2 * Math.PI / 180, tanH = Math.tan(half), R = o.tipR > 0 ? o.tipR : 0, ht = R ? 0 : Math.max(0, o.tip || 0) / 2;
    var rT = R * Math.cos(half), zT = R * (1 - Math.sin(half));        // where the cone meets the ball
    return {
      half: half, tanH: tanH, tipR: R, halfTip: ht,
      rise: function (r){
        if (R){ if (r <= rT) return R - Math.sqrt(Math.max(0, R * R - r * r)); return zT + (r - rT) / tanH; }
        return Math.max(0, r - ht) / tanH;
      },
      reach: function (d){
        d = Math.max(0, d);
        if (R){ if (d <= zT) return Math.sqrt(Math.max(0, R * R - (R - d) * (R - d))); return rT + (d - zT) * tanH; }
        return ht + d * tanH;
      },
      // how far from its axis it cuts the floor it's standing on: its flat tip's edge, or (a ball) only its centre
      floorReach: ht
    };
  }
  // A V-bit's tip follows the centre-line of the shape: wherever the shape is W wide, the tip
  // sits W/2 from both edges at a depth of (W/2) / tan(half angle), so the cone's sides just
  // touch the outline. Found the way F-Engrave does it: walk every outline in small steps; at
  // each, the largest circle touching the outline there and staying inside the shape has its
  // centre on the centre-line and its radius sets the depth. Walking in order keeps the path
  // continuous, and sharp corners come out sharp (the circle shrinks to nothing into them).
  //
  // opts: loops (closed; the shape is everything inside an odd number of them, so letters with
  //       holes just work), angle (the bit's included angle, degrees), maxDepth (optional cap:
  //       beyond it the floor is flat and the middle is left for a clearing pass), passDepth,
  //       z0, safeZ, feed, plunge, step (how finely the outline is walked, mm),
  //       clear {toolDia, allowance}: the end mill that clears the flat floor first, and what its pocket leaves
  //       on the walls. Given that, the V-bit also flattens the floor that cutter can't get to (see FLOOR, below),
  //       in passes floorStep apart (0.127 mm, 0.005 in, if not given).
  function vcarve(opts){
    var o = Object.assign({angle: 60, tip: 0, tipR: 0, maxDepth: 0, startDepth: 0, passDepth: 0, z0: 0, safeZ: 5, feed: 1000, plunge: 400, step: 0.15}, opts);
    // startDepth: the carve begins this far below the surface, so the walls meet the outline at that
    // depth rather than at the surface. It's what makes an inlay plug wedge into its pocket.
    var sd = o.startDepth > 0 ? o.startDepth : 0;
    var bit = vbitShape(o), tanH = bit.tanH;
    var loops = o.loops.map(function (l) { return G.clean(l); }).filter(function (l) { return l.length > 2; });
    if (!loops.length) return {moves: [], warning: 'nothing to carve: pick closed shapes'};
    // Each outline runs with the shape on its left: nesting depth decides which way that is.
    loops = loops.map(function (l, i) {
      var depth = 0;
      loops.forEach(function (m, j) { if (i !== j && G.pointInLoop(l[0][0], l[0][1], m)) depth++; });
      return depth % 2 === 0 ? G.ensureCCW(l) : G.ensureCW(l);
    });
    var idx = loops.map(function (l) { return G.pathIndex(l, true); });
    var span = 0;
    loops.forEach(function (l) { l.forEach(function (p) { span = Math.max(span, Math.abs(p[0]), Math.abs(p[1])); }); });
    // the bit's side meets the walls at the shape's half width r when it's rise(r) below the start depth
    var rCap = o.maxDepth > 0 ? bit.reach(o.maxDepth - sd) : Infinity, rLimit = Math.min(rCap, 4 * span + 10);
    // Is every outline at least `need` away from (x, y), looking no further than cap? It stops at the first that
    // isn't, and tries the outline the point came from first, since that's the likeliest. (This used to measure
    // to every outline every time and compare the nearest: the same answer, but a carve over hundreds of shapes
    // took minutes.)
    function clearOf(x, y, cap, need, own){
      if (idx[own].dist(x, y, cap) < need) return false;
      for (var t = 0; t < idx.length; t++) if (t !== own && idx[t].dist(x, y, cap) < need) return false;
      return true;
    }
    // the largest circle touching the outline at p, grown along the inward normal (nx, ny)
    var tol = 0.002;
    function inscribed(px, py, nx, ny, own){
      var lo = 0, hi = rLimit;
      if (clearOf(px + nx * hi, py + ny * hi, hi + 1, hi - tol, own)) return hi;
      for (var it = 0; it < 32 && hi - lo > 1e-4; it++){
        var mid = (lo + hi) / 2;
        if (clearOf(px + nx * mid, py + ny * mid, mid + 1, mid - tol, own)) lo = mid; else hi = mid;
      }
      return lo;
    }
    var paths = [], flatHit = false, deepest = 0;
    loops.forEach(function (l, own) {
      var n = l.length, pts = [];
      function push(x, y, r){
        if (r >= rCap - 1e-6) flatHit = true;
        var z = -(sd + bit.rise(r)); if (z < deepest) deepest = z;   // narrower than a flat tip: at the start depth
        pts.push([x, y, z, r]);                                   // (r: the half width here, for curved bits below)
      }
      for (var i = 0; i < n; i++){
        var a = l[i], b = l[(i + 1) % n], pv = l[(i - 1 + n) % n];
        var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
        if (len < 1e-9) continue;
        var ux = dx / len, uy = dy / len, nx = -uy, ny = ux;       // left normal: into the shape
        // at the vertex: a convex corner comes to a point (depth 0); a reflex one fans the circle round it
        var ix = a[0] - pv[0], iy = a[1] - pv[1], il = Math.hypot(ix, iy) || 1;
        ix /= il; iy /= il;
        var turn = ix * uy - iy * ux;                               // > 0: left turn = convex corner
        if (turn > 1e-6) push(a[0], a[1], 0);
        else if (turn < -1e-6){
          var a0 = Math.atan2(ix, -iy), a1 = Math.atan2(ux, -uy);   // normals before and after
          var da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
          var k = Math.max(1, Math.ceil(Math.abs(da) / (8 * Math.PI / 180)));
          for (var q = 0; q <= k; q++){
            var an = a0 + da * q / k, fx = Math.cos(an), fy = Math.sin(an);
            var rr = inscribed(a[0], a[1], fx, fy, own);
            push(a[0] + fx * rr, a[1] + fy * rr, rr);
          }
        }
        // along the edge
        var steps = Math.max(1, Math.ceil(len / o.step));
        for (var sI = 1; sI < steps; sI++){
          var t = sI / steps, px = a[0] + dx * t, py = a[1] + dy * t;
          var r = inscribed(px, py, nx, ny, own);
          push(px + nx * r, py + ny * r, r);
        }
      }
      if (pts.length) pts.push(pts[0].slice());                    // round to the start
      // A sharp V-bit's side is straight, so going straight from one point to the next it touches the walls all the
      // way, and its depth follows. A flat or ball tip makes the side curved: going straight between a deep point
      // and a shallow one (up into a corner, or out to a corner of an outline made of short straight pieces), the bit
      // is too low part way, and its side cuts past the walls. (Up to 0.7 mm past a letter's outline with a tapered
      // ball nose.) So for those bits each step is cut into short ones, each as deep as the bit's shape says for the
      // half width there. Taken partway between two points, that's never deeper than the straight line.
      if (bit.tipR > 0 || bit.halfTip > 0){
        var fine = [];
        for (var pq = 0; pq < pts.length; pq++){
          var P0 = pts[pq];
          if (pq > 0){
            var P1 = pts[pq - 1], dl = Math.hypot(P0[0] - P1[0], P0[1] - P1[1]), nf = Math.ceil(dl / 0.05);
            if (nf > 1 && Math.abs(P0[3] - P1[3]) > 1e-9){
              for (var f = 1; f < nf; f++){
                var u = f / nf, ru = P1[3] + (P0[3] - P1[3]) * u;
                fine.push([P1[0] + (P0[0] - P1[0]) * u, P1[1] + (P0[1] - P1[1]) * u, -(sd + bit.rise(ru)), ru]);
              }
            }
          }
          fine.push(P0);
        }
        pts = fine;
      }
      paths.push(simplify3(pts, 0.004));
    });
    // passes: the same paths, each level no deeper than its share of the depth
    var levels = [];
    var total = -deepest;
    if (o.passDepth > 0 && total > o.passDepth + 1e-6){
      for (var d = o.passDepth; d < total - 1e-6; d += o.passDepth) levels.push(-d);
    }
    levels.push(-Infinity);                                         // the final, full-depth pass
    var moves = [{g: 0, z: o.safeZ}];
    levels.forEach(function (floor) {
      paths.forEach(function (pts) {
        if (!pts.length) return;
        var first = pts[0];
        moves.push({g: 0, z: o.safeZ});
        moves.push({g: 0, x: first[0], y: first[1]});
        moves.push({g: 0, z: o.z0 + 0.5});
        moves.push({g: 1, z: o.z0 + Math.max(first[2], floor), f: o.plunge});
        for (var k2 = 1; k2 < pts.length; k2++)
          moves.push({g: 1, x: pts[k2][0], y: pts[k2][1], z: o.z0 + Math.max(pts[k2][2], floor), f: o.feed});
      });
    });
    // FLOOR: what the clearing cutter leaves. It's round, so it can't get into the floor's corners, or into any
    // part of the floor narrower than itself, and the passes above only run the tip round the floor's edge. So the
    // tip goes back over what's left, at the floor's depth, along lines that follow the walls one floorStep apart,
    // the way VCarve's V-bit does: straight down to depth, round and round, on to the next place.
    //   The floor is where the tip can go without its cone touching a wall: rCap or more from every wall. The
    // cutter cleared everything within its radius of where its centre could go. What's neither is left. Every
    // move here keeps the tip rCap or more from the walls, lines and the links between them alike, so nothing
    // but floor is cut. A pointed tip leaves ridges floorStep / (2 tan(half angle)) high between its lines (up to
    // a fifth more on the line into a square corner, where the lines turn).
    var floorRuns = 0, floorArea = 0;
    if (o.clear && o.clear.toolDia > 0 && flatHit && isFinite(rCap)){
      var fs = Math.max(0.05, o.floorStep > 0 ? o.floorStep : 0.127);
      var res = Math.max(0.04, Math.min(0.1, fs * 0.75));
      var Rc = o.clear.toolDia / 2, reachLv = Rc + 0.01 + (o.clear.allowance > 0 ? o.clear.allowance : 0);
      var F = G.distanceField(loops, res, res * 3), N = F.w * F.h, fd = F.d, c;
      var to = new Float64Array(N), any = false;         // squared distance to where the cutter's centre went
      for (c = 0; c < N; c++){ var can = fd[c] >= reachLv; to[c] = can ? 0 : 1e20; if (can) any = true; }
      if (any) G.edt2(to, F.w, F.h, res);
      // Left: floor further from the cutter's centre than its radius. Between grid points that distance reads
      // up to about 0.7 of a cell long, so a cell counts only if it's 0.75 of a cell clear: a straight edge the
      // cutter did reach isn't called left. The lines kept below spread further than that to make up for it.
      var near = new Float64Array(N), maxIn = 0, cells = 0;
      var bx0 = F.w, by0 = F.h, bx1 = -1, by1 = -1;
      for (c = 0; c < N; c++){
        var isLeft = fd[c] >= rCap && Math.sqrt(to[c]) > Rc + 0.01 + res * 0.75;
        near[c] = isLeft ? 0 : 1e20;
        if (!isLeft) continue;
        cells++;
        if (fd[c] - rCap > maxIn) maxIn = fd[c] - rCap;
        var cx = c % F.w, cy = (c - cx) / F.w;
        if (cx < bx0) bx0 = cx; if (cx > bx1) bx1 = cx; if (cy < by0) by0 = cy; if (cy > by1) by1 = cy;
      }
      to = null;
      if (cells){
        floorArea = cells * res * res;
        G.edt2(near, F.w, F.h, res);                     // squared distance to the nearest floor that's left
        var spread = fs + res * 2, mask = new Uint8Array(N), pad = Math.ceil(spread / res) + 2;
        for (c = 0; c < N; c++) if (near[c] <= spread * spread) mask[c] = 1;
        near = null;
        var runs = [], wx0 = Math.max(0, bx0 - pad), wy0 = Math.max(0, by0 - pad), wx1 = Math.min(F.w - 1, bx1 + pad), wy1 = Math.min(F.h - 1, by1 + pad);
        var trace = function (level, where){
          G.isoRuns(F, level, where, wx0, wy0, wx1, wy1).forEach(function (rn) {
            var pts = G.simplify(rn.pts, 0.01, rn.closed);
            if (pts.length >= 2) runs.push({pts: pts, closed: rn.closed && pts.length > 2});
          });
        };
        // Down the middle of a narrow part, the lines from the two sides meet. The last pair can be nearly two
        // steps apart with nothing between them (the next line in would be past the middle), which would leave a
        // ridge twice the height. So a line half a step further in is added, only where there's no full line
        // further in to do the job: where nothing within a step of it is a whole step deeper into the floor.
        // `top`: the furthest from the walls of anything within a step of each grid point.
        var top = topWithin(F, Math.ceil(fs / res), wx0, wy0, wx1, wy1), midMask = new Uint8Array(N), x, y;
        for (var lv = rCap; lv <= rCap + maxIn + fs; lv += fs){
          if (lv > rCap) trace(lv, mask);                 // (the first line, at the floor's edge, is the walls' own pass)
          var anyMid = false;
          for (y = wy0; y <= wy1; y++) for (x = wx0; x <= wx1; x++){ c = y * F.w + x; var isMid = mask[c] && top[c] < lv + fs; midMask[c] = isMid ? 1 : 0; if (isMid) anyMid = true; }
          if (anyMid) trace(lv + fs / 2, midMask);
        }
        // may the tip go straight from a to b at depth? Only if every bit of the way is floor.
        var fieldAt = function (px, py){
          var gx = (px - F.x0) / res, gy = (py - F.y0) / res;
          var x0 = Math.max(0, Math.min(F.w - 2, Math.floor(gx))), y0 = Math.max(0, Math.min(F.h - 2, Math.floor(gy)));
          var tx = gx - x0, ty = gy - y0, w = F.w;
          return (fd[y0*w+x0]*(1-tx) + fd[y0*w+x0+1]*tx) * (1-ty) + (fd[(y0+1)*w+x0]*(1-tx) + fd[(y0+1)*w+x0+1]*tx) * ty;
        };
        var linkOk = function (a, b){
          var L = G.dist(a[0], a[1], b[0], b[1]);
          if (L > 3) return false;
          var n = Math.max(1, Math.ceil(L / (res / 2)));
          for (var i = 0; i <= n; i++) if (fieldAt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) < rCap + fs * 0.5) return false;
          return true;
        };
        // the nearest line next, from either end (a loop: from its nearest corner), so one place is finished
        // before the tip moves to another
        var zf = o.z0 - o.maxDepth, here = null, done = new Uint8Array(runs.length), leftN = runs.length;
        floorRuns = runs.length;
        while (leftN){
          var bi = -1, bd = Infinity, bEnd = 0;
          for (var ri = 0; ri < runs.length; ri++){
            if (done[ri]) continue;
            var rp = runs[ri].pts;
            if (!here){ bi = ri; break; }
            var d0 = G.dist(here[0], here[1], rp[0][0], rp[0][1]);
            if (d0 < bd){ bd = d0; bi = ri; bEnd = 0; }
            var d1 = G.dist(here[0], here[1], rp[rp.length - 1][0], rp[rp.length - 1][1]);
            if (d1 < bd){ bd = d1; bi = ri; bEnd = 1; }
          }
          done[bi] = 1; leftN--;
          var rn = runs[bi], line = rn.pts;
          if (rn.closed){
            var si = 0;
            if (here){ var sd2 = Infinity; for (var q2 = 0; q2 < line.length; q2++){ var dq = G.dist(here[0], here[1], line[q2][0], line[q2][1]); if (dq < sd2){ sd2 = dq; si = q2; } } }
            line = line.slice(si).concat(line.slice(0, si)); line.push(line[0]);
          } else if (bEnd) line = line.slice().reverse();
          if (here && linkOk(here, line[0])) moves.push({g: 1, x: line[0][0], y: line[0][1], z: zf, f: o.feed});
          else {
            moves.push({g: 0, z: o.safeZ});
            moves.push({g: 0, x: line[0][0], y: line[0][1]});
            moves.push({g: 0, z: o.z0 + 0.5});
            moves.push({g: 1, z: zf, f: o.plunge});
          }
          for (var k3 = 1; k3 < line.length; k3++) moves.push({g: 1, x: line[k3][0], y: line[k3][1], z: zf, f: o.feed});
          here = line[line.length - 1];
        }
      }
    }
    moves.push({g: 0, z: o.safeZ});
    return {moves: moves, depth: total, flatCapped: flatHit, passes: levels.length, paths: paths.length, floorRuns: floorRuns, floorArea: floorArea,
            warning: flatHit ? 'wider parts reach the maximum depth and have a flat floor: the middle of those needs a clearing toolpath' : null};
  }
  // drop points that lie on a straight line (in 3D) between their neighbours, within tol
  function simplify3(pts, tol){
    if (pts.length < 3) return pts;
    var keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
    (function rdp(a, b){
      var A = pts[a], B = pts[b], dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], L2 = dx*dx + dy*dy + dz*dz, md = -1, mi = -1;
      for (var i = a + 1; i < b; i++){
        var P = pts[i], t = L2 > 0 ? ((P[0]-A[0])*dx + (P[1]-A[1])*dy + (P[2]-A[2])*dz) / L2 : 0;
        t = Math.max(0, Math.min(1, t));
        var ex = A[0] + dx*t - P[0], ey = A[1] + dy*t - P[1], ez = A[2] + dz*t - P[2], d = Math.sqrt(ex*ex + ey*ey + ez*ez);
        if (d > md){ md = d; mi = i; }
      }
      if (md > tol){ keep[mi] = 1; rdp(a, mi); rdp(mi, b); }
    })(0, pts.length - 1);
    return pts.filter(function (_, i) { return keep[i]; });
  }

  // ---- drilling --------------------------------------------------------
  // GRBL has no drilling cycles (no G81/G83), so pecking is written out move by move: feed down
  // one peck, retract to clear the chips, rapid back to just above the depth already reached,
  // and go again.
  //
  // opts: points [[x,y],...], depth (positive), z0, safeZ, retract (height above z0 to come up
  //       to between pecks), peck (0 = one plunge), feed (the plunge rate), dwell (seconds at the
  //       bottom, 0 = none)
  function drill(opts){
    var o = Object.assign({depth: 3, z0: 0, safeZ: 5, retract: 1, peck: 0, feed: 200, dwell: 0}, opts);
    var src = o.points || [], pts = routeOrder(src, [0, 0]).map(function (i) { return [src[i][0], src[i][1]]; });
    var bottom = o.z0 - o.depth, top = o.z0 + o.retract, moves = [];
    var clearance = 0.3;                                // stop this far above the last depth before feeding again
    moves.push({g: 0, z: o.safeZ});
    pts.forEach(function (p) {
      moves.push({g: 0, x: p[0], y: p[1]});
      moves.push({g: 0, z: top});
      if (o.peck > 0 && o.peck < o.depth){
        var reached = o.z0;
        while (reached > bottom + 1e-9){
          var next = Math.max(bottom, reached - o.peck);
          moves.push({g: 1, z: next, f: o.feed});
          reached = next;
          if (reached > bottom + 1e-9){
            moves.push({g: 0, z: top});                   // clear the chips
            moves.push({g: 0, z: Math.min(top, reached + clearance)});
          }
        }
      } else {
        moves.push({g: 1, z: bottom, f: o.feed});
      }
      if (o.dwell > 0) moves.push({dwell: o.dwell});
      moves.push({g: 0, z: o.safeZ});
    });
    return {moves: moves, holes: pts.length, depth: o.depth};
  }
  // Visit points in a sensible order: always the nearest one not yet drilled.
  function orderNearest(points, from){
    var left = points.map(function (p) { return [p[0], p[1]]; }), out = [], cur = from || [0, 0];
    while (left.length){
      var bi = 0, bd = Infinity;
      for (var i = 0; i < left.length; i++){
        var d = G.dist(cur[0], cur[1], left[i][0], left[i][1]);
        if (d < bd){ bd = d; bi = i; }
      }
      cur = left.splice(bi, 1)[0];
      out.push(cur);
    }
    return out;
  }

  // The order to visit points in, as indexes into points: the nearest one next, from `from`, then any two legs that
  // cross untangled (2-opt), which only ever shortens the route. Nearest-next alone left stragglers to come back for:
  // 90 holes on Clint's arm inserts went 2.16 m between holes, 1.91 m untangled (2026-10-23).
  // before[i] (optional): indexes that must be visited before i (shapes inside shape i, cut before it frees them).
  // With any of those, or over 1500 points, the route isn't untangled (it could break the order; it's slow).
  function routeOrder(points, from, before){
    var n = points.length, done = [], out = [], cur = from || [0, 0], i;
    var need = [], after = [];
    for (i = 0; i < n; i++){ done.push(false); need.push(0); after.push([]); }
    var nested = false;
    if (before) before.forEach(function (b, k) {
      (b || []).forEach(function (j) { if (j !== k && j >= 0 && j < n){ need[k]++; after[j].push(k); nested = true; } });
    });
    for (var s = 0; s < n; s++){
      var bi = -1, bd = Infinity;
      for (i = 0; i < n; i++){
        if (done[i] || need[i] > 0) continue;
        var d = G.dist(cur[0], cur[1], points[i][0], points[i][1]);
        if (d < bd){ bd = d; bi = i; }
      }
      if (bi < 0) for (i = 0; i < n; i++) if (!done[i]){ bi = i; break; }   // (shapes each inside the other: any order)
      done[bi] = true; out.push(bi); cur = points[bi];
      after[bi].forEach(function (k) { need[k]--; });
    }
    if (nested || n < 3 || n > 1500) return out;
    var P = function (k) { return k < 0 ? from || [0, 0] : points[out[k]]; };
    var D = function (a, b) { return G.dist(a[0], a[1], b[0], b[1]); };
    for (var sweep = 0, better = true; better && sweep < 60; sweep++){
      better = false;
      for (var a = 0; a < n - 1; a++){
        for (var c = a + 1; c < n; c++){
          // legs (a-1 → a) and (c → c+1) become (a-1 → c) and (a → c+1): the stretch a..c the other way round
          var p0 = P(a - 1), pa = P(a), pc = P(c), last = c === n - 1;
          var was = D(p0, pa) + (last ? 0 : D(pc, P(c + 1))), now = D(p0, pc) + (last ? 0 : D(pa, P(c + 1)));
          if (now < was - 1e-9){
            for (var l = a, r = c; l < r; l++, r--){ var t = out[l]; out[l] = out[r]; out[r] = t; }
            better = true;
          }
        }
      }
    }
    return out;
  }

  // ---- G-code ----------------------------------------------------------
  // Writes what 454 Control expects: millimetres, absolute, explicit spindle,
  // no canned cycles, no arcs (the toolpath is already flattened).
  function toGcode(result, opts){                    // one toolpath: kept for simple callers
    var o = Object.assign({rpm: 18000, tool: 1, name: 'profile', safeZ: 5}, opts);
    return toGcodeJob([{moves: result.moves, name: o.name, tool: o.tool, toolName: o.toolName, rpm: o.rpm}], o);
  }
  // A whole job: toolpaths in order, each with its own tool. A tool change is written only when
  // the tool actually changes, and each toolpath is named in a comment so 454 Control can show it.
  function toGcodeJob(parts, opts){
    var o = Object.assign({safeZ: 5, precision: 3}, opts);
    var out = [], last = {x: null, y: null, z: null, f: null, g: null}, tool = null, rpm = null;
    function num(v){
      var t = (+v).toFixed(o.precision);
      if (t.indexOf('.') >= 0) t = t.replace(/0+$/, '').replace(/\.$/, '');
      return t === '-0' ? '0' : t;
    }
    // Text for a comment, on one line: a line break in a name would start a new line of G-code.
    function say(t){ return String(t === undefined || t === null ? '' : t).replace(/[\u0000-\u001f\u007f]+/g, ' '); }
    out.push('(454 CAM)');
    (o.notes || []).forEach(function (t) { out.push(';' + say(t)); });   // assumptions worth seeing at the machine
    // Which bit each tool number is, as VCarve lists them: 454 Control reads this and names the bit at the start
    // and at each tool change ("Insert T2: 6.35 mm cutter"). Semicolon comments: a tool's name may have brackets.
    var listed = {}, toolList = [];
    parts.forEach(function (part) { if (part.tool !== undefined && !listed[part.tool]){ listed[part.tool] = 1; toolList.push(part); } });
    if (toolList.length){
      out.push(';Tools used in this file:');
      toolList.forEach(function (part) { out.push(';' + part.tool + ' = ' + say(part.toolName || 'tool ' + part.tool)); });
    }
    out.push('G21');                                    // millimetres
    out.push('G90');                                    // absolute
    out.push('G17');
    parts.forEach(function (part) {
      if (part.tool !== tool){
        if (tool !== null){ out.push('G0 Z' + num(o.safeZ)); out.push('M5'); }
        out.push(';Toolpath: ' + say(part.name));
        if (part.toolName) out.push(';Tool: ' + say(part.toolName));
        out.push('M6 T' + part.tool);
        tool = part.tool; rpm = null;
        last = {x: null, y: null, z: null, f: null, g: null};  // position is unknown after a change
      } else {
        out.push(';Toolpath: ' + say(part.name));
        if (part.toolName) out.push(';Tool: ' + say(part.toolName));
      }
      if (part.rpm !== rpm){ out.push('M3 S' + part.rpm); rpm = part.rpm; }
      part.moves.forEach(function (m) {
        if (m.dwell){ out.push('G4 P' + num(m.dwell)); return; }
        var bits = [];
        var g = m.g === 0 ? 'G0' : 'G1';
        if (g !== last.g){ bits.push(g); last.g = g; }
        if (m.x !== undefined && m.x !== last.x){ bits.push('X' + num(m.x)); last.x = m.x; }
        if (m.y !== undefined && m.y !== last.y){ bits.push('Y' + num(m.y)); last.y = m.y; }
        if (m.z !== undefined && m.z !== last.z){ bits.push('Z' + num(m.z)); last.z = m.z; }
        if (m.g === 1 && m.f !== undefined && m.f !== last.f){ bits.push('F' + num(m.f)); last.f = m.f; }
        if (bits.length > (g === last.g && bits[0] === g ? 1 : 0)) out.push(bits.join(''));
      });
    });
    out.push('G0 Z' + num(o.safeZ));
    out.push('M5');
    out.push('M30');
    return out.join('\n') + '\n';
  }

  return {profile: profile, pocket: pocket, vcarve: vcarve, vbitShape: vbitShape, drill: drill, orderNearest: orderNearest, routeOrder: routeOrder, toGcode: toGcode, toGcodeJob: toGcodeJob, loopLength: loopLength, orient: orient,
          distanceAlong: distanceAlong, evenTabPoints: evenTabPoints, edgeTabPoints: edgeTabPoints, straightEdges: straightEdges, pointAt: pointAt, passCount: passCount, passDepths: passDepths};
});
