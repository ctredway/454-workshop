// An AI reading the drawing: the private connection (src/ai/ai-access.js), and what Claude runs to use it
// (src/ai/claude-helper.js), run for real and talking over a real pipe. Design's answers are stood in for here; they're
// tested in apps/design/test/ai-read.test.mjs.
import { describe, it, expect, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { spawn, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { createAiAccess, READS } = require('../src/ai/ai-access.js');
const { makeExtension, helper } = require('../scripts/make-extension.js');
const HELPER = fileURLToPath(new URL('../src/ai/claude-helper.js', import.meta.url));

const cleanup = [];
afterEach(() => { cleanup.splice(0).forEach((f) => f()); });
function rig(read = async (what) => ({ was: what })) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'p454ai-')), file = path.join(dir, 'ai-access.json'), asked = [], changes = [];
  const make = () => createAiAccess({ net, fs, crypto, file, onChange: (on) => changes.push(on), read: (w) => { asked.push(w); return read(w); },
    address: (id) => (process.platform === 'win32' ? '\\\\.\\pipe\\p454-test-' + id : path.join(dir, id + '.sock')) });
  const a = make();
  cleanup.push(() => { a.quit(); fs.rmSync(dir, { recursive: true, force: true }); });
  return { a, make, dir, file, asked, changes, saved: () => JSON.parse(fs.readFileSync(file, 'utf8')) };
}
// one line to the connection, and everything that comes back (null: it couldn't connect)
const raw = (address, text) => new Promise((res) => {
  let got = ''; const s = net.connect(address);
  s.setEncoding('utf8'); s.on('connect', () => s.write(text)); s.on('data', (d) => { got += d; }); s.on('error', () => res(null)); s.on('close', () => res(got));
});
// the helper, as Claude runs it: messages in, answers out
function claude(dir) {
  const p = spawn(process.execPath, [HELPER], { env: { ...process.env, P454_USER_DATA: dir } });
  const waiting = new Map(); let buf = '', n = 0, extra = [];
  p.stdout.setEncoding('utf8');
  p.stdout.on('data', (d) => { buf += d; let i; while ((i = buf.indexOf('\n')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1); if (waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } else extra.push(m); } });
  cleanup.push(() => p.kill());
  const ask = (method, params) => new Promise((res) => { const id = ++n; waiting.set(id, res); p.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n'); });
  return { ask, extra, write: (s) => p.stdin.write(s), call: async (name) => (await ask('tools/call', { name, arguments: {} })).result };
}

describe('the connection', () => {
  it('is off until it’s turned on, and nothing is there to connect to', async () => {
    const r = rig();
    expect(await r.a.restore()).toBe(false);
    expect(r.a.on).toBe(false);
    expect(fs.existsSync(r.file)).toBe(false);
  });
  it('answers its four requests, with the password, and nothing else', async () => {
    const r = rig(); await r.a.set(true);
    const { address, token } = r.saved();
    for (const read of READS) expect(JSON.parse(await raw(address, JSON.stringify({ token, read }) + '\n'))).toEqual({ result: { was: read } });
    r.asked.length = 0;
    for (const q of [{ read: 'job' }, { token: '', read: 'job' }, { token: 'x'.repeat(token.length), read: 'job' }, { token: token.slice(1), read: 'job' }])
      expect(JSON.parse(await raw(address, JSON.stringify(q) + '\n'))).toEqual({ error: 'not allowed' });
    for (const read of ['save', 'job()', 'constructor', ['job'], null, 'job"); menuDo("new'])
      expect(JSON.parse(await raw(address, JSON.stringify({ token, read }) + '\n')).error).toMatch(/no request/);
    expect(JSON.parse(await raw(address, 'hello\n')).error).toBe('not understood');
    expect(await raw(address, 'x'.repeat(10000))).toBeFalsy();
    expect(r.asked).toEqual([]);
  });
  it('off means off: no connection, the password gone, and a question under way gets no answer', async () => {
    let finish; const r = rig(() => new Promise((res) => { finish = res; })); await r.a.set(true);
    const { address, token } = r.saved(), under = raw(address, JSON.stringify({ token, read: 'job' }) + '\n');
    while (!finish) await new Promise((x) => setTimeout(x, 5));
    expect(await r.a.set(false)).toBe(false); finish({ secret: 1 });
    expect(await under || '').toBe('');
    expect(await raw(address, '\n')).toBe(null);
    expect(r.saved()).toEqual({ on: false });
    expect(r.changes).toEqual([true, false]);
  });
  it('is as it was left when the app starts again, at a new address with a new password', async () => {
    const r = rig(); await r.a.set(true); const first = r.saved(); r.a.quit();
    expect(r.saved()).toEqual({ on: true });
    const again = r.make(); cleanup.push(() => again.quit());
    expect(await again.restore()).toBe(true);
    expect(r.saved().token).not.toBe(first.token); expect(r.saved().address).not.toBe(first.address);
    await again.set(false);
    expect(await r.make().restore()).toBe(false);
  });
});

describe('what Claude runs', () => {
  it('introduces itself, and lists four tools marked as reading only', async () => {
    const c = claude(rig().dir);
    const hi = (await c.ask('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } })).result;
    expect(hi.protocolVersion).toBe('2025-06-18'); expect(hi.serverInfo.name).toBe('454-workshop');
    expect(hi.instructions).toMatch(/never say a job is safe to run/);
    expect((await c.ask('initialize', { protocolVersion: '1999-01-01' })).result.protocolVersion).toBe('2025-11-25');
    c.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
    const { tools } = (await c.ask('tools/list')).result;
    expect(tools.map((t) => t.name)).toEqual(['read_job', 'read_shapes', 'read_toolpaths', 'read_warnings']);
    for (const t of tools) expect(t.annotations).toMatchObject({ readOnlyHint: true, destructiveHint: false });
    expect((await c.ask('resources/list')).error.code).toBe(-32601);
    expect((await c.ask('tools/call', { name: 'save' })).error.code).toBe(-32602);
    expect(c.extra).toEqual([]);                                    // nothing was said about the notification
    c.write('{broken\n'); await c.ask('ping');
    expect(c.extra.map((m) => m.error.code)).toEqual([-32700]);
  });
  it('passes on what Design says, and says plainly when it’s off, closed, or Design couldn’t answer', async () => {
    const r = rig(async (w) => { if (w === 'shapes') throw new Error('its window is closed.'); return w === 'warnings' ? { error: 'couldn’t read that' } : { name: 'Sign — ½ in', was: w }; });
    const c = claude(r.dir);
    expect(await c.call('read_job')).toMatchObject({ isError: true, content: [{ text: expect.stringMatching(/AI access is off/) }] });
    await r.a.set(true);
    const ok = await c.call('read_job');
    expect(ok.isError).toBeUndefined(); expect(JSON.parse(ok.content[0].text)).toEqual({ name: 'Sign — ½ in', was: 'job' });
    expect((await c.call('read_shapes')).content[0].text).toMatch(/window is closed/);
    expect(await c.call('read_warnings')).toMatchObject({ isError: true, content: [{ text: 'couldn’t read that' }] });
    const { address, token } = r.saved();
    r.a.quit();
    expect((await c.call('read_job')).content[0].text).toMatch(/isn’t open/);
    fs.writeFileSync(r.file, JSON.stringify({ on: true, address, token }));      // the app stopped without tidying up
    expect((await c.call('read_job')).content[0].text).toMatch(/isn’t open/);
    const b = r.make(); cleanup.push(() => b.quit()); await b.restore();         // opened again: the same helper finds it
    expect(JSON.parse((await c.call('read_job')).content[0].text).was).toBe('job');
  });
});

describe('the Claude extension', () => {
  it('is a zip of the description, the helper and the icon, undamaged', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'p454ext-')), f = path.join(dir, 'x.mcpb'); cleanup.push(() => fs.rmSync(dir, { recursive: true, force: true }));
    makeExtension(f, '1.2.3-beta.4');
    const py = 'import sys,zipfile,json\nz=zipfile.ZipFile(sys.argv[1])\nassert z.testzip() is None\nsys.stdout.buffer.write(json.dumps({n:z.read(n).hex() for n in z.namelist()}).encode())';
    let out = null;
    for (const p of ['python3', 'python']) { const r = spawnSync(p, ['-c', py, f], { maxBuffer: 1e8 }); if (r.status === 0) { out = r.stdout; break; } }
    if (!out) throw new Error('Python couldn’t read the zip');
    const files = Object.fromEntries(Object.entries(JSON.parse(out.toString())).map(([n, h]) => [n, Buffer.from(h, 'hex')]));
    expect(Object.keys(files)).toEqual(['manifest.json', 'server/claude-helper.js', 'icon.png']);
    const m = JSON.parse(files['manifest.json'].toString());
    expect(m.version).toBe('1.2.3-beta.4'); expect(m.tools.map((t) => t.name)).toEqual(['read_job', 'read_shapes', 'read_toolpaths', 'read_warnings']);
    expect(files[m.server.entry_point].toString()).toBe(helper('1.2.3-beta.4')); expect(helper('1.2.3-beta.4')).toContain("VERSION = '1.2.3-beta.4'");
    expect(files[m.icon].subarray(1, 4).toString()).toBe('PNG');
  });
});
