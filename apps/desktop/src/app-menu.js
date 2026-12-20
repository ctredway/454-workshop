// The menu bar: File, Edit, View, Window, Help, as in most programs.
//
// File holds what you do with a file, and changes with the window in front: a drawing's actions in 454 Design,
// Open G-code file in 454 Control. Window switches between the two. Help holds the help, the docs, problem
// reports, updates and About. (It used to be one "454 Workshop" menu holding all of it, with no File menu.)
//
// This builds the menu's description only, with no Electron in it, so it can be tested. main.js gives it the
// actions and turns it into the real menu.
//   kind      'design', 'control' or 'other': the window in front
//   act       { page(name), showDesign, showControl, docs, report, about, closeWindow, devTools }
//             page(name) asks the window in front to do something (its own menuDo, in the page)
//   updates   the update items, from main.js (none in a copy that can't update)
//   recent    454 Design's recent files, newest first: [{path, name, dir}] (design-files.js)
//             act.openRecent(path) opens one; act.clearRecent() empties the list
//   ai        whether an AI may read the drawing; act.aiToggle() changes it, act.aiSetup() says how to connect one
'use strict';

// A recent file's line in the menu: its name, then the folder it's in (the end of it, if it's long). An & is
// doubled, or Windows would take it as marking the next letter.
function recentLabel(r) {
  const dir = r.dir && r.dir.length > 46 ? '…' + r.dir.slice(-45) : (r.dir || '');
  return (r.name + (dir ? '   (' + dir + ')' : '')).replace(/&/g, '&&');
}
function menuTemplate({ kind, act, updates = [], recent = [], startWith = 'design', ai = false }) {
  // An action the page also has a key for. The key is shown, not taken: the page's own handler does the work,
  // so the menu and the key do one thing, and neither works while one of the page's dialogs has the screen.
  const page = (label, name, key) => Object.assign({ label, click: () => act.page(name) }, key ? { accelerator: key, registerAccelerator: false } : {});
  const sep = { type: 'separator' };
  const fileEnd = [
    // closing goes through each window's own check: Control asks while the machine is busy, Design about an
    // unsaved drawing
    { label: 'Close window', accelerator: 'CmdOrCtrl+W', click: act.closeWindow },
    { role: 'quit', label: 'Exit', accelerator: 'CmdOrCtrl+Q' },
  ];
  const file = kind === 'design' ? [
    page('New', 'new', 'CmdOrCtrl+N'),
    page('New from template…', 'newFromTemplate'),
    page('Open…', 'open', 'CmdOrCtrl+O'),
    { label: 'Open recent', submenu: recent.length
      ? recent.map((r) => ({ label: recentLabel(r), click: () => act.openRecent(r.path) })).concat([sep, { label: 'Clear this list', click: act.clearRecent }])
      : [{ label: 'No recent files yet', enabled: false }] },
    page('Import…', 'import', 'CmdOrCtrl+I'),
    page('Save', 'save', 'CmdOrCtrl+S'),
    page('Save As…', 'saveAs', 'CmdOrCtrl+Shift+S'),
    page('Recover last drawing', 'recover'),
    sep,
    page('Export DXF…', 'dxf'),
    page('Export SVG…', 'svg'),
    page('Save G-code…', 'gcode'),
    sep,
    page('Job setup…', 'jobSetup'),
    page('Settings…', 'settings'),
    // an AI on this computer reading the drawing (src/ai/ai-access.js): off until it's ticked
    { label: 'AI access', submenu: [
      { label: 'Let an AI read my drawing', type: 'checkbox', checked: ai, click: () => act.aiToggle() },
      { label: 'Set up Claude…', click: () => act.aiSetup() },
    ] },
    sep,
    ...fileEnd,
  ] : kind === 'control' ? [
    page('Open G-code file…', 'open', 'CmdOrCtrl+O'),
    sep,
    page('Settings…', 'settings'),
    sep,
    ...fileEnd,
  ] : fileEnd;
  // Edit, in 454 Design: the drawing's own edits, through the page (shortcuts.js, menuEdit), with its keys shown.
  // In a text box the page answers 'text' and the app does the box's own (main.js), so Copy copies typed text there.
  // Elsewhere, the browser's own, for text boxes and the docs.
  const edit = kind === 'design' ? [
    page('Undo', 'undo', 'CmdOrCtrl+Z'),
    page('Redo', 'redo', 'CmdOrCtrl+Y'),
    sep,
    page('Cut', 'cut', 'CmdOrCtrl+X'),
    page('Copy', 'copy', 'CmdOrCtrl+C'),
    page('Paste', 'paste', 'CmdOrCtrl+V'),
    page('Paste in place', 'pasteInPlace', 'CmdOrCtrl+Shift+V'),
    page('Duplicate', 'duplicate', 'CmdOrCtrl+D'),
    page('Delete', 'delete', 'Delete'),
    sep,
    page('Select all', 'selectAll', 'CmdOrCtrl+A'),
    page('Group', 'group', 'CmdOrCtrl+G'),
    page('Ungroup', 'ungroup', 'CmdOrCtrl+U'),
  ] : [{ role: 'undo' }, { role: 'redo' }, sep, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }];
  // Tools, in 454 Design only: the toolbar's tools, in its own groups. Each item is 'tb:' and the button's name in
  // Design's PANEL_BTNS (move.js), and does what that button does; a key is shown where the tool has one.
  // (Design's tests hold this list to the toolbar: every tool is here, and each key is the one its button names.)
  const tb = (label, name, key) => page(label, 'tb:' + name, key);
  const tools = [
    { label: 'Draw', submenu: [
      tb('Select', 'select', 'V'), tb('Line', 'line', 'L'), tb('Rectangle', 'rect', 'R'), tb('Circle', 'circle', 'C'),
      tb('Ellipse', 'ellipse'), tb('Polygon', 'polygon'), tb('Star', 'star'), tb('Arc', 'arc', 'A'), tb('Polyline', 'poly', 'P'),
      tb('Text', 'textT', 'K'),
    ] },
    { label: 'Change shapes', submenu: [
      tb('Fillet', 'fillet', 'F'), tb('Fillet corners', 'filletAllT'), tb('Trim', 'trim', 'T'), tb('Extend', 'extend', 'E'),
      tb('Offset', 'offsetT', 'O'), tb('Edit nodes', 'nodeT', 'N'),
    ] },
    { label: 'Move and copy', submenu: [
      tb('Copy by base point', 'copyT', 'M'), tb('Mirror', 'mirrorT', 'Shift+M'), tb('Flip horizontal', 'flipHBtn', 'Shift+H'),
      tb('Flip vertical', 'flipVBtn', 'Shift+V'), tb('Rotate', 'rotateT', 'Shift+R'), tb('Array', 'arrayT', 'Y'),
    ] },
    { label: 'Combine', submenu: [
      tb('Weld', 'weldBtn'), tb('Subtract', 'subtractBtn'), tb('Intersect', 'intersectBtn'), sep, tb('Join', 'joinBtn'), tb('Explode', 'explodeBtn'),
    ] },
    { label: 'Text', submenu: [tb('Text on curve', 'textCurveBtn'), tb('Convert to curves', 'curvesBtn')] },
    { label: 'Align and nest', submenu: [
      tb('Nest parts…', 'nestBtn'),
      sep,
      tb('Center in material', 'alMat', 'F9'), tb('Center left-right in material', 'alMatX'), tb('Center top-bottom in material', 'alMatY'),
      sep,
      tb('Center on last picked', 'alCenter'), tb('Line up centers left-right', 'alHCenter'), tb('Line up centers top-bottom', 'alVCenter'),
      tb('Align left edges', 'alLeft'), tb('Align right edges', 'alRight'), tb('Align top edges', 'alTop'), tb('Align bottom edges', 'alBottom'),
      tb('Concentric', 'alConc'), tb('Same width', 'alSameW'), tb('Same height', 'alSameH'), tb('Same size', 'alSame'),
      tb('Keep lined up', 'alKeep'),
      sep,
      tb('Space evenly left to right', 'alDistH'), tb('Space evenly top to bottom', 'alDistV'),
    ] },
    sep,
    tb('Dimension', 'dimT', 'D'), tb('Measure', 'measureT', 'I'), tb('Parameters…', 'paramsBtn'),
    sep,
    tb('Offset guide', 'guide', 'G'), tb('Remove all guides', 'clearGuides'), tb('Machine area', 'machArea'),
  ];
  const inApp = kind === 'design' || kind === 'control';
  return [
    { label: 'File', submenu: file },
    { label: 'Edit', submenu: edit },
    { label: 'View', submenu: [
      ...(kind === 'design' ? [page('Show or hide dimensions', 'dims', 'Shift+D'), sep] : []),
      { role: 'reload' }, { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, sep, { role: 'togglefullscreen' },
      sep, { label: 'Toggle developer tools', accelerator: 'CmdOrCtrl+Shift+I', click: act.devTools },
    ] },
    ...(kind === 'design' ? [{ label: 'Tools', submenu: tools }] : []),
    { label: 'Window', submenu: [
      { label: '454 Design', accelerator: 'CmdOrCtrl+2', click: act.showDesign, type: 'checkbox', checked: kind === 'design' },
      { label: '454 Control', accelerator: 'CmdOrCtrl+1', click: act.showControl, type: 'checkbox', checked: kind === 'control' },
      sep,
      // which opens when 454 Workshop starts, on this computer (start-with.js)
      { label: 'Open at start', submenu: [
        { label: '454 Design', type: 'radio', checked: startWith !== 'control', click: () => act.startWith('design') },
        { label: '454 Control', type: 'radio', checked: startWith === 'control', click: () => act.startWith('control') },
      ] },
    ] },
    { label: 'Help', submenu: [
      ...(inApp ? [page('Help', 'help', 'F1')] : []),
      { label: 'Docs', click: act.docs },
      // a GitHub form in the browser, with this build's version and the computer filled in (report.js)
      { label: 'Report a problem…', click: act.report },
      ...(updates.length ? [sep, ...updates] : []),
      sep,
      { label: 'About 454 Workshop', click: act.about },
    ] },
  ];
}
// Which of the app's windows a page is, from its address
function windowKind(url) {
  let p = '';
  try { p = new URL(url).pathname; } catch (e) { return 'other'; }
  if (p === '/design.html' || p === '/design' || p === '/design/') return 'design';
  if (p === '/' || p === '/index.html' || p === '/control' || p === '/control/') return 'control';   // not /docs/index.html
  return 'other';
}

module.exports = { menuTemplate, windowKind, recentLabel };
