// 454 desktop: 454 Control and 454 Design in their own windows, and the machine process that owns the
// serial port. Pages are served from the app's own files through a private app:// scheme: it lets them
// fetch their bundled files (fonts, the tool-database reader) and gives both one shared home for saved
// data, so Design sees Control's work area and both share the tool library.
'use strict';
const { app, BrowserWindow, utilityProcess, MessageChannelMain, dialog, Menu, shell, protocol, net, ipcMain, powerSaveBlocker, clipboard } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

const APP_DIR = path.join(__dirname, '..', 'app');
const ORIGIN = 'app://454';
// "454" looks like a number, and the page side reads a numeric host as an IP address: pages actually
// live at app://0.0.1.198/ (454 = 0.0.1.198). Node's URL doesn't do that for app:, and gives every app:
// address the origin "null", so origins can't be compared here: check the scheme and both forms of the
// host instead. (Changing the host would move where both apps keep their saved data.)
const PAGE_HOSTS = ['454', '0.0.1.198'];
// what this build contains (written by scripts/build-app.js)
const BUILD = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'app', 'build-info.json'), 'utf8')); } catch (e) { return { cam: false }; } })();
function isAppPage(u) { return u.protocol === 'app:' && PAGE_HOSTS.indexOf(u.host) >= 0; }
// The app is "454 Workshop", but its saved data (tool library, settings, drawings) has always been in a
// folder named "454", and Electron names that folder after the app. Keep using it, so renaming the app
// doesn't make everything seem to vanish.
app.setPath('userData', path.join(app.getPath('appData'), '454'));
// tests only (never set in normal use): a data folder of their own. Electron takes no notice of APPDATA, and a test run
// against the real folder works on the real settings and drawings (or, with the app open, on a copy in memory).
if (process.env.P454_USER_DATA) app.setPath('userData', process.env.P454_USER_DATA);
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);

let control = null, design = null, machine = null;
const docsWindows = new Set();

// ---- the machine process
function startMachine() {
  machine = utilityProcess.fork(path.join(__dirname, 'machine', 'machine.js'), [], { serviceName: '454 machine' });
  machine.on('exit', (code) => {
    machine = null;
    if (app.isQuitting) return;
    // It should never stop on its own. If it does, say so plainly and start a new one: the connection
    // is gone, so Control will show the machine as disconnected.
    dialog.showErrorBox('The machine connection stopped', `454 Workshop's connection process exited (code ${code}). It will restart; reconnect to the machine before carrying on.`);
    startMachine(); linkControl();
  });
}
// A fresh direct channel between Control's page and the machine process, each time the page loads.
function linkControl() {
  if (!control || control.isDestroyed() || !machine) return;
  const { port1, port2 } = new MessageChannelMain();
  machine.postMessage({ type: 'window' }, [port1]);
  control.webContents.postMessage('machine-port', null, [port2]);
}

// ---- windows
function guardClose(win) {
  // A page blocks closing while something is in progress (Control: the machine is busy). In a browser
  // that shows the browser's own prompt; here it needs a real one.
  win.webContents.on('will-prevent-unload', (e) => {
    // Design holds closing for a drawing not saved to a file: ask Save, Don't save or Cancel, and carry on
    // with the close (or the quit) once it's settled. Not calling e.preventDefault() keeps it open meanwhile.
    if (win === design) {
      const quitting = !!app.isQuitting;
      settleDrawing().then((ok) => {
        if (!ok) { app.isQuitting = false; return; }                  // cancelled: nothing closes
        if (quitting) app.quit(); else if (!win.isDestroyed()) win.close();
      });
      return;
    }
    const isControl = win === control;
    const choice = dialog.showMessageBoxSync(win, {
      type: 'warning', buttons: ['Keep it open', 'Close anyway'], defaultId: 0, cancelId: 0,
      title: isControl ? 'The machine is busy' : 'Close this window?',
      message: isControl ? 'The machine is busy.' : 'This window has something in progress.',
      detail: isControl ? 'A job, probe or jog is in progress, or the spindle is on. Closing now stops sending partway through. Stop it in 454 first if you can.'
                        : 'Closing it now may lose what you were doing.',
    });
    if (choice === 1) e.preventDefault();
  });
}
// Before Design closes (the window, a quit, or a restart to update): if its drawing isn't saved to a file, ask.
// Save… opens Design's Save As (true once saved; cancelling it keeps the window open); Don't save puts the
// drawing aside for File > Recover last drawing (apps/design/src/js/unsaved.js). True: Design may close now.
let settling = null;
function settleDrawing() {
  if (settling) return settling;                  // one question at a time, however many ways closing started
  settling = (async () => {
    const win = design;
    if (!win || win.isDestroyed()) return true;
    const run = (js) => win.webContents.executeJavaScript(js, true);   // true: as if clicked, so Save As may open
    let unsaved = false;
    try { unsaved = await run('typeof drawingUnsaved === "function" && drawingUnsaved()'); } catch (e) { return true; }
    if (!unsaved) return true;
    if (!win.isFocused()) win.focus();                              // ask over Design, where the drawing is
    const response = await askUser({
      type: 'question', buttons: ['Save…', 'Don’t save', 'Cancel'], defaultId: 0, cancelId: 2, noLink: true,
      title: '454 Design', message: 'Save the drawing before closing?',
      detail: 'It hasn’t been saved to a file since it last changed. Don’t save puts it aside: File → Recover last drawing brings it back next time.',
    });
    if (response === 2) return false;
    try { return !!(await run(response === 0 ? 'designCloseSave()' : 'designCloseDiscard()')); } catch (e) { return false; }
  })().finally(() => { settling = null; });
  return settling;
}
function route(url) {
  if (process.env.P454_E2E_OUT) fs.appendFileSync(process.env.P454_E2E_OUT + '.routes', url + '\n');
  // Links between the apps open the right window; the docs get their own; the web goes to the browser.
  if (/^https?:/i.test(url)) { shell.openExternal(url); return; }
  let u; try { u = new URL(url); } catch (e) { return; }
  if (!isAppPage(u)) return;                                  // anything else (mailto:, other schemes): ignored
  const p = u.pathname;
  if (['/design.html', '/design', '/design/'].includes(p)) showDesign();
  else if (['/', '/index.html', '/control', '/control/'].includes(p)) showControl();     // the website's /control/ is Control here
  else openDocs(url);
}
function wire(win) {
  guardClose(win);
  win.webContents.setWindowOpenHandler(({ url }) => { route(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => {
    const here = win.webContents.getURL().split('?')[0], there = url.split('?')[0].split('#')[0];
    if (docsWindows.has(win) && isDocsPage(there)) return;            // browsing the docs: stay in this window
    if (there !== here.split('#')[0]) { e.preventDefault(); route(url); }
  });
}
function makeWindow(url, title) {
  const win = new BrowserWindow({
    width: 1400, height: 900, minWidth: 960, minHeight: 640, backgroundColor: '#14181d', title,
    icon: path.join(__dirname, 'assets', 'icon.png'),       // the window and taskbar on Linux (Windows takes it from the .exe)
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  wire(win);
  win.loadURL(url);
  return win;
}
function showControl() {
  if (control && !control.isDestroyed()) { control.show(); control.focus(); return control; }
  control = makeWindow(ORIGIN + '/index.html', '454 Control');
  control.webContents.on('did-finish-load', linkControl);
  control.on('closed', () => { control = null; });
  return control;
}
function showDesign() {
  if (design && !design.isDestroyed()) { design.show(); design.focus(); return design; }
  // with CAM if this build has it; otherwise firmly off (?cam=off also clears a "CAM on" choice an
  // earlier build left in storage, which would otherwise ask for files this build doesn't have)
  design = makeWindow(ORIGIN + '/design.html?' + (BUILD.cam ? 'cam' : 'cam=off'), '454 Design');
  design.on('closed', () => { design = null; });
  return design;
}
let aboutWin = null;
function openAbout() {
  if (aboutWin && !aboutWin.isDestroyed()) { aboutWin.focus(); return aboutWin; }
  const about = aboutWin = new BrowserWindow({ width: 440, height: 470, resizable: false, minimizable: false, maximizable: false, backgroundColor: '#14181d',
    title: 'About 454 Workshop', icon: path.join(__dirname, 'assets', 'icon.png'), autoHideMenuBar: true,
    parent: BrowserWindow.getFocusedWindow() || undefined,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true } });
  about.setMenu(null);
  wire(about); about.loadURL(ORIGIN + '/about.html');
  about.on('closed', () => { aboutWin = null; });
  return about;
}
function isDocsPage(url) { try { const u = new URL(url); return isAppPage(u) && /^\/docs(\/|$)/.test(u.pathname); } catch (e) { return false; } }
function openDocs(url) {
  const open = [...docsWindows].find((d) => !d.isDestroyed());           // one docs window: reuse it
  if (open) { open.loadURL(url); if (open.isMinimized()) open.restore(); open.focus(); return open; }
  const w = new BrowserWindow({ width: 1000, height: 820, backgroundColor: '#14181d', title: '454 Workshop docs', icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true } });
  wire(w); w.loadURL(url); docsWindows.add(w); w.on('closed', () => docsWindows.delete(w));
  return w;
}

// ---- automatic updates (src/updater.js): from GitHub Releases, never during a job, never forced
const { createUpdater, installability } = require('./updater');
// 454 Control's own judgement: a job, probe, quick action or jog running, the spindle on, the machine moving
function machineBusyNow() {
  return control && !control.isDestroyed()
    ? control.webContents.executeJavaScript('typeof machineBusy === "function" ? machineBusy() : false', true) : Promise.resolve(false);
}
let updater = null;
function askUser(opts) {
  // tests only: answers given in advance, and every question written down
  if (process.env.P454_UPDATE_ANSWERS !== undefined) {
    askUser.q = askUser.q || process.env.P454_UPDATE_ANSWERS.split(',').filter((x) => x !== '').map(Number);
    if (process.env.P454_UPDATE_LOG) fs.appendFileSync(process.env.P454_UPDATE_LOG, JSON.stringify({ t: Date.now(), message: opts.message, buttons: opts.buttons }) + '\n');
    return Promise.resolve(askUser.q.length ? askUser.q.shift() : (opts.cancelId !== undefined ? opts.cancelId : 0));
  }
  const parent = BrowserWindow.getFocusedWindow() || (design && !design.isDestroyed() ? design : null) || (control && !control.isDestroyed() ? control : null);
  return (parent ? dialog.showMessageBox(parent, opts) : dialog.showMessageBox(opts)).then((r) => r.response);
}
function setupUpdates() {
  const feed = process.env.P454_UPDATE_FEED;          // tests only: a local update server
  const { autoUpdater } = require('electron-updater');
  if (feed) {                                     // tests only: an unpackaged build, told where the test server is
    const cfg = path.join(require('os').tmpdir(), 'p454-update-test.yml');
    fs.writeFileSync(cfg, 'provider: generic\nurl: ' + feed + '\nupdaterCacheDirName: p454-update-test\n');
    autoUpdater.forceDevUpdateConfig = true; autoUpdater.updateConfigPath = cfg;
  }
  updater = createUpdater({
    autoUpdater, fs, currentVersion: app.getVersion(),
    installable: feed ? { ok: true } : installability({ platform: process.platform, isPackaged: app.isPackaged, execPath: process.execPath,
                                                        env: process.env, fs, path, productName: '454 Workshop' }),
    // 454 Control's own judgement: a job, probe, quick action or jog running, the spindle on, the machine moving
    isBusy: machineBusyNow,
    ask: askUser,
    setProgress: (p) => BrowserWindow.getAllWindows().forEach((w) => { if (!w.isDestroyed()) w.setProgressBar(p); }),
    settingsFile: path.join(app.getPath('userData'), 'updates.json'),
    log: (m) => { console.log('[updates] ' + m); if (process.env.P454_UPDATE_LOG) fs.appendFileSync(process.env.P454_UPDATE_LOG, JSON.stringify({ log: m }) + '\n'); },
    onChange: () => { Menu.setApplicationMenu(menu()); showUpdateInPages(); },
    beforeRestart: settleDrawing,                  // Design's unsaved drawing: Save, Don't save, or Cancel (stays open)
    firstCheckAfter: feed ? (+process.env.P454_UPDATE_FIRST || 500) : 30e3,
    idlePoll: feed ? 2000 : 60e3,                  // how often to look for an idle machine (quicker in tests)
  });
  updater.start();
}
// The notice in Control's and Design's headers (src/renderer/update-badge.js, through preload.js): what the
// updater has found, sent to every window, and what the notice asks for when it's clicked.
function showUpdateInPages() {
  const view = updater.view;
  for (const w of [control, design]) if (w && !w.isDestroyed()) w.webContents.send('updates:view', view);
}
function fromAppPage(e) { try { return isAppPage(new URL(e.senderFrame.url)); } catch (err) { return false; } }

// ---- 454 Design's files, by path (src/design-files.js): Save goes back to the file a drawing came from
const { createDesignFiles } = require('./design-files');
const { reportUrl, osName } = require('./report');
let designFiles = null;
function files() {
  if (designFiles) return designFiles;
  // tests only: the Open and Save windows answered in advance (P454_FILE_OPEN: paths, | between; P454_FILE_SAVEAS: a path)
  const testDialog = {
    showOpenDialog: async () => ({ canceled: !process.env.P454_FILE_OPEN, filePaths: (process.env.P454_FILE_OPEN || '').split('|').filter(Boolean) }),
    showSaveDialog: async () => ({ canceled: !process.env.P454_FILE_SAVEAS, filePath: process.env.P454_FILE_SAVEAS }),
  };
  const useTest = process.env.P454_FILE_OPEN !== undefined || process.env.P454_FILE_SAVEAS !== undefined;
  designFiles = createDesignFiles({ fs, path, dialog: useTest ? testDialog : dialog,
    listFile: path.join(app.getPath('userData'), 'design-files.json'), recentFile: path.join(app.getPath('userData'), 'design-recent.json'),
    onRecent: () => Menu.setApplicationMenu(menu()),                 // File > Open recent shows the list as it is now
    log: (m) => console.log('[files] ' + m) });
  return designFiles;
}
ipcMain.handle('files:open', (e, kind) => (fromAppPage(e) ? files().open(BrowserWindow.fromWebContents(e.sender), kind === 'import' || kind === 'template' ? kind : 'open') : []));
ipcMain.handle('files:saveAs', (e, text, suggested) => (fromAppPage(e) ? files().saveAs(BrowserWindow.fromWebContents(e.sender), String(text), suggested ? String(suggested) : '') : null));
ipcMain.handle('files:save', (e, p, text) => (fromAppPage(e) ? files().save(String(p), String(text)) : { ok: false, why: 'not allowed' }));
// a recent file again (only one on the list), and a project opened another way put on the list
ipcMain.handle('files:openRecent', (e, p) => (fromAppPage(e) ? files().openRecent(String(p)) : null));
ipcMain.handle('files:noteRecent', (e, p) => (fromAppPage(e) ? files().noteRecent(String(p)) : false));

ipcMain.handle('updates:view', (e) => (updater && fromAppPage(e) ? updater.view : null));
ipcMain.handle('updates:do', async (e, action) => {
  if (!updater || !fromAppPage(e)) return { ok: false };
  if (action === 'download') { updater.download(); return { ok: true }; }        // it reports its progress as it goes
  if (action === 'skip') { updater.skip(); return { ok: true }; }
  if (action === 'restart') return updater.restart();                          // refused while the machine is busy
  return { ok: false };
});
// ---- an AI reading the drawing (src/ai/ai-access.js): File > AI access, off until it's turned on
let aiAccess = null;
function ai() {
  if (aiAccess) return aiAccess;
  const dir = app.getPath('userData');
  aiAccess = require('./ai/ai-access').createAiAccess({
    net: require('net'), fs, crypto: require('crypto'), file: path.join(dir, 'ai-access.json'),
    address: (id) => (process.platform === 'win32' ? '\\\\.\\pipe\\454-workshop-' + id : path.join(dir, 'ai-' + id + '.sock')),
    // Design's page answers, from its own short list (apps/design/src/js/ai-read.js); nothing else is ever run there
    read: (what) => {
      if (!design || design.isDestroyed()) throw new Error('its window is closed. Ask the user to open it (Window, 454 Design).');
      return Promise.race([design.webContents.executeJavaScript('aiRead(' + JSON.stringify(what) + ')'),
        new Promise((res, rej) => setTimeout(() => rej(new Error('it took too long. It may be busy working out a toolpath.')), 30000))]);
    },
    onChange: (on) => { Menu.setApplicationMenu(menu()); if (design && !design.isDestroyed()) design.webContents.send('ai:view', on); },
    log: (m) => console.log('[ai] ' + m),
  });
  return aiAccess;
}
async function aiToggle() {
  if (ai().on) { await ai().set(false); return; }
  const yes = await askUser({ type: 'question', buttons: ['Let it read', 'Cancel'], defaultId: 1, cancelId: 1, noLink: true, title: 'AI access',
    message: 'Let an AI on this computer read your drawing?',
    detail: 'An AI you’ve connected, such as Claude, will be able to read the drawing that’s open in 454 Design: its shapes, toolpaths and warnings. It can’t change anything, and it can’t reach 454 Control or the machine.\n\n' +
            'What it reads is sent to the company that runs the AI.\n\nAn AI can be wrong. Don’t take its word that a job is safe to run: use Preview in wood, and cut it in the air first.\n\nIt stays on until you turn it off. Design’s header shows when it’s on.' });
  if (yes !== 0) { Menu.setApplicationMenu(menu()); return; }              // (puts the menu's tick back)
  if (!(await ai().set(true))) await askUser({ type: 'warning', buttons: ['OK'], title: 'AI access', message: 'AI access couldn’t be turned on.', detail: 'The connection for it couldn’t be opened on this computer. Restart 454 Workshop and try again.' });
}
async function aiSetup() {
  const pick = await askUser({ type: 'info', buttons: ['Save the Claude extension…', 'Copy for Claude Code', 'Close'], defaultId: 0, cancelId: 2, noLink: true, title: 'Set up Claude',
    message: 'Connect Claude to 454 Design (once on each computer)',
    detail: 'Claude’s desktop app: save the extension, then double-click the saved file. Claude opens and asks to install it.\n\n' +
            'Claude Code: copy the command, then paste it into a terminal. It needs Node.js.\n\n' +
            'Then tick File → AI access → Let an AI read my drawing, open a drawing, and ask Claude something like “Look over the job I have open in 454 Design. Is anything wrong with it?”' });
  const failed = (message, e) => askUser({ type: 'warning', buttons: ['OK'], title: 'Set up Claude', message, detail: e.message });
  if (pick === 0) {
    const opts = { title: 'Save the Claude extension', defaultPath: path.join(app.getPath('downloads'), '454-workshop.mcpb'), filters: [{ name: 'Claude extension', extensions: ['mcpb'] }] };
    const r = design && !design.isDestroyed() ? await dialog.showSaveDialog(design, opts) : await dialog.showSaveDialog(opts);
    if (r.canceled || !r.filePath) return;
    try { fs.writeFileSync(r.filePath, fs.readFileSync(path.join(APP_DIR, 'ai', '454-workshop.mcpb'))); shell.showItemInFolder(r.filePath); }
    catch (e) { await failed('The extension couldn’t be saved there.', e); }
  } else if (pick === 1) {
    // a copy of the helper where Claude Code can run it: what's inside the app's own package, only the app can read
    const helper = path.join(app.getPath('userData'), 'claude-helper.js');
    try { fs.writeFileSync(helper, fs.readFileSync(path.join(APP_DIR, 'ai', 'claude-helper.js'))); clipboard.writeText('claude mcp add --scope user 454-workshop -- node "' + helper + '"'); }
    catch (e) { await failed('The command couldn’t be made.', e); }
  }
}
ipcMain.handle('ai:view', (e) => fromAppPage(e) && ai().on);
ipcMain.handle('ai:off', async (e) => { if (fromAppPage(e)) await ai().set(false); return ai().on; });

function updateMenu() {
  if (!updater) return [];
  const s = updater.settings, st = updater.state, ok = updater.installable.ok;
  return [
    { label: st.downloaded ? 'Restart to update to ' + st.downloaded + '\u2026' : 'Check for updates\u2026', click: () => updater.checkNow() },
    { label: 'Updates', submenu: [
      { label: 'Check automatically', type: 'checkbox', checked: s.auto && ok, enabled: ok, click: (i) => updater.setAuto(i.checked) },
      { type: 'separator' },
      { label: 'Stable releases', type: 'radio', checked: s.channel !== 'beta', enabled: ok, click: () => updater.setChannel('stable') },
      { label: 'Beta: pre-releases too', type: 'radio', checked: s.channel === 'beta', enabled: ok, click: () => updater.setChannel('beta') },
    ] },
  ];
}
const { menuTemplate, windowKind } = require('./app-menu');
// which app opens at start, on this computer (start-with.js), read when first needed
let START_WITH = null;
function startWith() { return START_WITH || (START_WITH = require('./start-with').createStartWith({ file: path.join(app.getPath('userData'), 'start-with.json'), fs })); }
// the Edit items a text box does for itself (each is a webContents method of the same name)
const TEXT_EDITS = ['cut', 'copy', 'paste', 'delete', 'selectAll'];
// The menu bar (app-menu.js): File, Edit, View, Window, Help. File follows the window in front, so the menu is
// built again whenever another window comes to the front.
function menu() {
  const focused = () => BrowserWindow.getFocusedWindow();
  const front = focused();
  const kind = front && !front.isDestroyed() ? (front === design ? 'design' : front === control ? 'control' : windowKind(front.webContents.getURL())) : 'other';
  return Menu.buildFromTemplate(menuTemplate({ kind, updates: updateMenu(), recent: kind === 'design' ? files().recent() : [], startWith: startWith().app, ai: !!aiAccess && aiAccess.on, act: {
    aiToggle, aiSetup,
    // the page does it, through its own menuDo: the same thing its button or its keys do
    // An Edit item with the focus in a text box comes back 'text': the box's own cut, copy, paste, delete or select all
    page: (name) => { const w = focused(); if (w && !w.isDestroyed()) w.webContents.executeJavaScript('typeof menuDo === "function" && menuDo(' + JSON.stringify(name) + ')', true)
      .then((r) => { const wc = w.webContents; if (r === 'text' && TEXT_EDITS.includes(name) && !wc.isDestroyed()) wc[name](); }).catch(() => {}); },
    // a recent file: the page opens it, as it opens any other (and asks nothing of a dialog that has the screen)
    openRecent: (p) => { const w = focused(); if (w && !w.isDestroyed()) w.webContents.executeJavaScript('typeof menuDo === "function" && menuDo("recent", ' + JSON.stringify(p) + ')', true).catch(() => {}); },
    clearRecent: () => files().clearRecent(),
    showDesign, showControl,
    startWith: (v) => { startWith().set(v); Menu.setApplicationMenu(menu()); },
    docs: () => openDocs(ORIGIN + '/docs/index.html'),
    report: () => shell.openExternal(reportUrl({ version: app.getVersion(), os: osName(process.platform, require('os').release()) })),
    about: openAbout,
    closeWindow: () => { const w = focused(); if (w) w.close(); },
    devTools: () => { const w = focused(); if (w) w.webContents.toggleDevTools(); },
  } }));
}
app.on('browser-window-focus', () => Menu.setApplicationMenu(menu()));

// ---- tests only (never set in normal use): run a script in a page once it's up, save the result, quit
function testHook() {
  if (process.env.P454_SHOT_ABOUT) {
    const w = openAbout();
    w.webContents.once('did-finish-load', async () => {
      await new Promise((r) => setTimeout(r, 800));
      fs.writeFileSync(process.env.P454_SHOT_ABOUT, (await w.webContents.capturePage()).toPNG());
      app.isQuitting = true; app.exit(0);
    });
    return true;
  }
  const jobs = [];
  if (process.env.P454_E2E) jobs.push({ win: () => showControl(), script: process.env.P454_E2E, out: process.env.P454_E2E_OUT, shot: process.env.P454_E2E_SHOT });
  if (process.env.P454_E2E_DOCS) jobs.push({ win: () => openDocs(ORIGIN + (process.env.P454_E2E_DOCS_PAGE || '/docs/index.html')), script: process.env.P454_E2E_DOCS, out: process.env.P454_E2E_DOCS_OUT, shot: process.env.P454_E2E_DOCS_SHOT });
  if (process.env.P454_E2E_DESIGN) jobs.push({ win: () => showDesign(), script: process.env.P454_E2E_DESIGN, out: process.env.P454_E2E_DESIGN_OUT, shot: process.env.P454_E2E_DESIGN_SHOT });
  if (process.env.P454_E2E_ABOUT) jobs.push({ win: () => openAbout(), script: process.env.P454_E2E_ABOUT, out: process.env.P454_E2E_ABOUT_OUT, shot: true });
  if (!jobs.length) return false;
  let left = jobs.length;
  jobs.forEach((j) => {
    const w = j.win();
    // (Electron 35 and later give the details on the event; the separate arguments are going)
    w.webContents.on('console-message', (e, ...old) => {
      const level = e.level !== undefined ? e.level : old[0], message = e.message !== undefined ? e.message : old[1];
      const line = e.lineNumber !== undefined ? e.lineNumber : old[2], source = e.sourceId !== undefined ? e.sourceId : old[3];
      fs.appendFileSync(j.out + '.console', `[${level}] ${message} (${path.basename(source || '')}:${line})\n`);
    });
    w.webContents.once('did-finish-load', async () => {
      // P454_E2E_HIDE="after:for" (seconds): hide the window for a while, as when it's minimised (the soak test)
      const hide = /^(\d+):(\d+)$/.exec(process.env.P454_E2E_HIDE || '');
      if (hide) setTimeout(() => { w.hide(); setTimeout(() => w.show(), hide[2] * 1000); }, hide[1] * 1000);
      await new Promise((r) => setTimeout(r, 1200));
      // P454_E2E_MENU="Edit/Copy@1000,Tools/Draw/Line@1500": click the menu bar's items (through submenus), that
      // long after the script starts
      (process.env.P454_E2E_MENU || '').split(',').filter(Boolean).forEach((s) => {
        const m = /^(.+)@(\d+)$/.exec(s);
        if (m) setTimeout(() => {
          let it = { submenu: Menu.getApplicationMenu() };
          for (const label of m[1].split('/')) it = it && it.submenu && it.submenu.items.find((i) => i.label === label);
          if (it) it.click();
        }, +m[2]);
      });
      let result;
      try { result = await w.webContents.executeJavaScript(fs.readFileSync(j.script, 'utf8')); }
      catch (e) { result = { error: String((e && e.message) || e) }; }
      await new Promise((r) => setTimeout(r, 1500));          // let any window the page opened appear
      if (j.shot) fs.writeFileSync(j.shot, (await w.webContents.capturePage()).toPNG());   // a picture of the window, for docs
      result = Object.assign({}, result, { windows: BrowserWindow.getAllWindows().map((x) => ({ title: x.getTitle(), url: x.webContents.getURL() })) });
      if (j.shot) fs.writeFileSync(j.out + '.png', (await w.webContents.capturePage()).toPNG());
      fs.writeFileSync(j.out, JSON.stringify(result, null, 1));
      if (--left === 0) { app.isQuitting = true; app.exit(0); }
    });
  });
  return true;
}

app.whenReady().then(() => {
  // app:// serves only files inside the app's own folder
  protocol.handle('app', (req) => {
    const u = new URL(req.url);
    let file = path.normalize(path.join(APP_DIR, decodeURIComponent(u.pathname)));
    if (!file.startsWith(APP_DIR + path.sep) && file !== APP_DIR) return new Response('Not found', { status: 404 });
    // the docs link to /docs/page (served from page.html) and to /docs (its index.html)
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    else if (!fs.existsSync(file) && !path.extname(file) && fs.existsSync(file + '.html')) file += '.html';
    return net.fetch(pathToFileURL(file).toString());
  });
  Menu.setApplicationMenu(menu());
  startMachine();
  // the computer stays awake while the machine is busy (src/keep-awake.js); P454_AWAKE_LOG records it, for tests
  require('./keep-awake').createKeepAwake(powerSaveBlocker, machineBusyNow, {
    everyMs: Number(process.env.P454_AWAKE_EVERY_MS) || 10000,
    log: (m) => { console.log('[awake] ' + m); if (process.env.P454_AWAKE_LOG) fs.appendFileSync(process.env.P454_AWAKE_LOG, m + '\n'); },
  });
  ai().restore();                                  // as it was left: off unless it was turned on
  const testing = testHook();                      // starts any test jobs: call it once
  if (!testing || process.env.P454_UPDATE_FEED) setupUpdates();
  // the one chosen for this computer (Window → Open at start; Design until one is), the other from the menu or its header button
  if (!testing) (startWith().app === 'control' ? showControl : showDesign)();
  if (process.env.P454_LIST_WINDOWS) setTimeout(() => {          // tests only: which windows opened at launch
    fs.writeFileSync(process.env.P454_LIST_WINDOWS, JSON.stringify(BrowserWindow.getAllWindows().map((w) => w.getTitle())));
    app.isQuitting = true; app.exit(0);
  }, 4000);
});
app.on('before-quit', () => { app.isQuitting = true; });
app.on('will-quit', () => { if (aiAccess) aiAccess.quit(); });
app.on('window-all-closed', () => { if (machine) machine.kill(); app.quit(); });
