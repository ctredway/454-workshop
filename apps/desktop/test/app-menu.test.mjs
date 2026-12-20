// The menu bar (src/app-menu.js): File, Edit, View, Window, Help, as in most programs. File follows the window in
// front. Built here without Electron, from the same description main.js turns into the real menu.
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { menuTemplate, windowKind, recentLabel } = require('../src/app-menu.js');

function build(kind, updates, recent, startWith) {
  const did = [];
  const act = { page: (n) => did.push('page:' + n), openRecent: (p) => did.push('recent:' + p), clearRecent: () => did.push('clearRecent') };
  for (const k of ['showDesign', 'showControl', 'docs', 'report', 'about', 'closeWindow', 'devTools']) act[k] = () => did.push(k);
  act.startWith = (v) => did.push('startWith:' + v);
  return { menu: menuTemplate({ kind, act, updates, recent, startWith }), did };
}
const labels = (items) => items.map((i) => i.type === 'separator' ? '-' : i.label || i.role);
const sub = (menu, name) => menu.find((m) => m.label === name).submenu;
const item = (menu, top, label) => sub(menu, top).find((i) => i.label === label);

describe('the menu bar', () => {
  it('is File, Edit, View, Window, Help, with Tools after View in 454 Design', () => {
    expect(labels(build('design').menu)).toEqual(['File', 'Edit', 'View', 'Tools', 'Window', 'Help']);
    for (const kind of ['control', 'other']) expect(labels(build(kind).menu)).toEqual(['File', 'Edit', 'View', 'Window', 'Help']);
    expect(labels(build('design').menu)).not.toContain('454 Workshop');
  });
  it('File, in 454 Design: a drawing’s actions, then Job setup and Settings, then Close and Exit', () => {
    expect(labels(sub(build('design').menu, 'File'))).toEqual(['New', 'New from template…', 'Open…', 'Open recent', 'Import…', 'Save', 'Save As…', 'Recover last drawing', '-',
      'Export DXF…', 'Export SVG…', 'Save G-code…', '-', 'Job setup…', 'Settings…', 'AI access', '-', 'Close window', 'Exit']);
  });
  it('AI access, in 454 Design’s File menu only: ticked when it’s on, and Set up Claude', () => {
    const did = [], act = { aiToggle: () => did.push('toggle'), aiSetup: () => did.push('setup') };
    for (const ai of [false, true]) {
      const items = item(menuTemplate({ kind: 'design', act, ai }), 'File', 'AI access').submenu;
      expect(labels(items)).toEqual(['Let an AI read my drawing', 'Set up Claude…']);
      expect(items[0].checked).toBe(ai);
      items.forEach((i) => i.click());
    }
    expect(did).toEqual(['toggle', 'setup', 'toggle', 'setup']);
    expect(item(menuTemplate({ kind: 'design', act }), 'File', 'AI access').submenu[0].checked).toBe(false);
    expect(item(menuTemplate({ kind: 'control', act, ai: true }), 'File', 'AI access')).toBeUndefined();
  });
  it('File, in 454 Control: Open G-code file, Settings, Close and Exit', () => {
    expect(labels(sub(build('control').menu, 'File'))).toEqual(['Open G-code file…', '-', 'Settings…', '-', 'Close window', 'Exit']);
  });
  it('File, in the docs or About: only Close and Exit', () => {
    expect(labels(sub(build('other').menu, 'File'))).toEqual(['Close window', 'Exit']);
  });
  it('each File item asks the page for its own action', () => {
    const want = { 'New': 'new', 'Open…': 'open', 'Import…': 'import', 'Save': 'save', 'Save As…': 'saveAs', 'Recover last drawing': 'recover', 'Export DXF…': 'dxf',
      'Export SVG…': 'svg', 'Save G-code…': 'gcode', 'Job setup…': 'jobSetup', 'Settings…': 'settings' };
    const { menu, did } = build('design');
    for (const [label, name] of Object.entries(want)) { did.length = 0; item(menu, 'File', label).click(); expect(did).toEqual(['page:' + name]); }
    const c = build('control');
    item(c.menu, 'File', 'Open G-code file…').click(); item(c.menu, 'File', 'Settings…').click();
    expect(c.did).toEqual(['page:open', 'page:settings']);
    const d = build('design');
    item(d.menu, 'File', 'Close window').click();
    expect(d.did).toEqual(['closeWindow']);
    expect(item(d.menu, 'File', 'Exit').role).toBe('quit');
  });
  it('the keys the pages already answer to are shown beside their items, and left to the pages', () => {
    const { menu } = build('design');
    const shown = { 'New': 'CmdOrCtrl+N', 'Open…': 'CmdOrCtrl+O', 'Import…': 'CmdOrCtrl+I', 'Save': 'CmdOrCtrl+S', 'Save As…': 'CmdOrCtrl+Shift+S' };
    for (const [label, key] of Object.entries(shown)) {
      expect(item(menu, 'File', label).accelerator).toBe(key);
      expect(item(menu, 'File', label).registerAccelerator, label + ': the page handles the key, with its own rules about open dialogs').toBe(false);
    }
    expect(item(menu, 'Help', 'Help').accelerator).toBe('F1');
    expect(item(menu, 'Help', 'Help').registerAccelerator).toBe(false);
    expect(item(build('control').menu, 'File', 'Open G-code file…').registerAccelerator).toBe(false);
    // the app's own keys are the menu's to take
    expect(item(menu, 'File', 'Close window').accelerator).toBe('CmdOrCtrl+W');
    expect(item(menu, 'File', 'Close window').registerAccelerator).toBeUndefined();
  });
  it('Window switches between the two apps, with the same keys as before, and ticks the one in front', () => {
    const { menu, did } = build('design');
    expect(labels(sub(menu, 'Window'))).toEqual(['454 Design', '454 Control', '-', 'Open at start']);
    expect(item(menu, 'Window', '454 Design').accelerator).toBe('CmdOrCtrl+2');
    expect(item(menu, 'Window', '454 Control').accelerator).toBe('CmdOrCtrl+1');
    item(menu, 'Window', '454 Control').click(); item(menu, 'Window', '454 Design').click();
    expect(did).toEqual(['showControl', 'showDesign']);
    expect([item(menu, 'Window', '454 Design').checked, item(menu, 'Window', '454 Control').checked]).toEqual([true, false]);
    const c = build('control').menu;
    expect([item(c, 'Window', '454 Design').checked, item(c, 'Window', '454 Control').checked]).toEqual([false, true]);
    const o = build('other').menu;
    expect([item(o, 'Window', '454 Design').checked, item(o, 'Window', '454 Control').checked]).toEqual([false, false]);
  });
  it('Help holds the help, the docs, problem reports, updates and About', () => {
    const updates = [{ label: 'Check for updates…' }, { label: 'Updates', submenu: [] }];
    const { menu, did } = build('design', updates);
    expect(labels(sub(menu, 'Help'))).toEqual(['Help', 'Docs', 'Report a problem…', '-', 'Check for updates…', 'Updates', '-', 'About 454 Workshop']);
    item(menu, 'Help', 'Help').click(); item(menu, 'Help', 'Docs').click(); item(menu, 'Help', 'Report a problem…').click(); item(menu, 'Help', 'About 454 Workshop').click();
    expect(did).toEqual(['page:help', 'docs', 'report', 'about']);
    // a copy that can't update itself has no update items, and no stray divider
    expect(labels(sub(build('control').menu, 'Help'))).toEqual(['Help', 'Docs', 'Report a problem…', '-', 'About 454 Workshop']);
    // the docs window has no help of its own to open
    expect(labels(sub(build('other', updates).menu, 'Help'))).toEqual(['Docs', 'Report a problem…', '-', 'Check for updates…', 'Updates', '-', 'About 454 Workshop']);
  });
  it('Edit, in 454 Design: the drawing’s own edits, each asking the page, with its keys shown and left to the page', () => {
    const { menu, did } = build('design');
    expect(labels(sub(menu, 'Edit'))).toEqual(['Undo', 'Redo', '-', 'Cut', 'Copy', 'Paste', 'Paste in place', 'Duplicate', 'Delete', '-', 'Select all', 'Group', 'Ungroup']);
    const want = { 'Undo': ['undo', 'CmdOrCtrl+Z'], 'Redo': ['redo', 'CmdOrCtrl+Y'], 'Cut': ['cut', 'CmdOrCtrl+X'], 'Copy': ['copy', 'CmdOrCtrl+C'],
      'Paste': ['paste', 'CmdOrCtrl+V'], 'Paste in place': ['pasteInPlace', 'CmdOrCtrl+Shift+V'], 'Duplicate': ['duplicate', 'CmdOrCtrl+D'],
      'Delete': ['delete', 'Delete'], 'Select all': ['selectAll', 'CmdOrCtrl+A'], 'Group': ['group', 'CmdOrCtrl+G'], 'Ungroup': ['ungroup', 'CmdOrCtrl+U'] };
    for (const [label, [name, key]] of Object.entries(want)) {
      const it = item(menu, 'Edit', label);
      did.length = 0; it.click();
      expect(did, label).toEqual(['page:' + name]);
      expect(it.role, label + ': not the browser’s, which acts on text, not the drawing').toBeUndefined();
      expect(it.accelerator).toBe(key);
      expect(it.registerAccelerator, label).toBe(false);
    }
  });
  it('Edit, in 454 Control and the docs: the browser’s own, for text', () => {
    for (const kind of ['control', 'other']) expect(labels(sub(build(kind).menu, 'Edit'))).toEqual(['undo', 'redo', '-', 'cut', 'copy', 'paste', 'selectAll']);
  });
  it('Tools, in 454 Design: the toolbar’s groups as submenus, then measuring and guides; each item asks the page', () => {
    const { menu, did } = build('design');
    expect(labels(sub(menu, 'Tools'))).toEqual(['Draw', 'Change shapes', 'Move and copy', 'Combine', 'Text', 'Align and nest', '-',
      'Dimension', 'Measure', 'Parameters…', '-', 'Offset guide', 'Remove all guides', 'Machine area']);
    expect(labels(item(menu, 'Tools', 'Draw').submenu)).toEqual(['Select', 'Line', 'Rectangle', 'Circle', 'Ellipse', 'Polygon', 'Star', 'Arc', 'Polyline', 'Text']);
    const line = item(menu, 'Tools', 'Draw').submenu.find((i) => i.label === 'Line');
    line.click(); item(menu, 'Tools', 'Measure').click();
    expect(did).toEqual(['page:tb:line', 'page:tb:measureT']);
    expect([line.accelerator, line.registerAccelerator]).toEqual(['L', false]);
    // (Design's own tests check every item against its toolbar)
  });
  it('View: in 454 Design, showing or hiding the dimensions (Shift+D, a key the page handles) first; otherwise as it was', () => {
    const { menu, did } = build('design');
    expect(labels(sub(menu, 'View'))).toEqual(['Show or hide dimensions', '-', 'reload', 'resetZoom', 'zoomIn', 'zoomOut', '-', 'togglefullscreen', '-', 'Toggle developer tools']);
    const dims = item(menu, 'View', 'Show or hide dimensions');
    expect([dims.accelerator, dims.registerAccelerator]).toEqual(['Shift+D', false]);
    dims.click();
    expect(did).toEqual(['page:dims']);
    expect(labels(sub(build('control').menu, 'View'))).toEqual(['reload', 'resetZoom', 'zoomIn', 'zoomOut', '-', 'togglefullscreen', '-', 'Toggle developer tools']);
  });
});

describe('File > Open recent, in 454 Design', () => {
  const recent = [{ path: 'C:\\Jobs\\bench.454.json', name: 'bench.454.json', dir: 'C:\\Jobs' }, { path: 'D:\\Signs\\Tom & Co.crv', name: 'Tom & Co.crv', dir: 'D:\\Signs' }];
  it('lists them newest first, each with its folder, then Clear this list', () => {
    const items = item(build('design', [], recent).menu, 'File', 'Open recent').submenu;
    expect(labels(items)).toEqual(['bench.454.json   (C:\\Jobs)', 'Tom && Co.crv   (D:\\Signs)', '-', 'Clear this list']);
  });
  it('clicking one opens that file; Clear empties the list', () => {
    const { menu, did } = build('design', [], recent), items = item(menu, 'File', 'Open recent').submenu;
    items[1].click(); items[3].click();
    expect(did).toEqual(['recent:D:\\Signs\\Tom & Co.crv', 'clearRecent']);
  });
  it('with none yet, says so, and can’t be clicked', () => {
    const items = item(build('design').menu, 'File', 'Open recent').submenu;
    expect(items).toEqual([{ label: 'No recent files yet', enabled: false }]);
  });
  it('a long folder shows its end, where the job’s name usually is', () => {
    const l = recentLabel({ name: 'a.454.json', dir: 'C:\\Users\\clint\\Documents\\Woodworking\\Customers\\2026\\Smith kitchen' });
    expect(l.startsWith('a.454.json   (…')).toBe(true);
    expect(l.endsWith('Smith kitchen)')).toBe(true);
    expect(l.length).toBeLessThan(70);
  });
  it('454 Control’s File menu has no recent list', () => {
    expect(labels(sub(build('control', [], recent).menu, 'File'))).not.toContain('Open recent');
  });
});

describe('which window is in front', () => {
  it('is told from its address', () => {
    expect(windowKind('app://0.0.1.198/design.html?cam')).toBe('design');
    expect(windowKind('app://0.0.1.198/index.html')).toBe('control');
    expect(windowKind('app://0.0.1.198/')).toBe('control');
    expect(windowKind('app://0.0.1.198/docs/design-tools.html')).toBe('other');
    expect(windowKind('app://0.0.1.198/docs/index.html')).toBe('other');
    expect(windowKind('app://0.0.1.198/about.html')).toBe('other');
    expect(windowKind('not an address')).toBe('other');
  });
});

describe('Window → Open at start: which app opens when 454 Workshop starts, on this computer', () => {
  it('ticks the one chosen (Design until one is), and choosing tells main.js', () => {
    const open = (m) => sub(m, 'Window').find((i) => i.label === 'Open at start').submenu;
    const ticks = (m) => open(m).map((i) => i.label + (i.checked ? ' ✓' : ''));
    expect(ticks(build('design').menu)).toEqual(['454 Design ✓', '454 Control']);
    expect(ticks(build('control', [], [], 'control').menu)).toEqual(['454 Design', '454 Control ✓']);
    const { menu, did } = build('other', [], [], 'design');
    open(menu).find((i) => i.label === '454 Control').click();
    expect(did).toEqual(['startWith:control']);
  });
});
