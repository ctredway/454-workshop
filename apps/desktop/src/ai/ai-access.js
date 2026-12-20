// File > AI access: lets an AI on this computer read the drawing open in 454 Design. Off until it's turned on.
//
// How it reaches the app: the AI's program (Claude) runs claude-helper.js, which connects here, over a named pipe
// (Windows) or a socket file (Linux). Nothing listens on the network, so no web page or other computer can reach it. The
// pipe's name and a password, both new each time, are in ai-access.json in the app's data folder, which is this user's.
//
// What it can ask for is READS, by name, and nothing else: no code, no files, no changes, and nothing of 454 Control.
'use strict';
const READS = ['job', 'shapes', 'toolpaths', 'warnings'];
const MAX_LINE = 4096;

function createAiAccess({ net, fs, crypto, file, address, read, onChange = () => {}, log = () => {} }) {
  let on = false, server = null;
  const sockets = new Set();
  const save = (o) => fs.writeFileSync(file, JSON.stringify(o, null, 1), { mode: 0o600 });

  async function answer(line, token) {
    let q; try { q = JSON.parse(line); } catch (e) { return { error: 'not understood' }; }
    const given = Buffer.from(String((q && q.token) || '')), want = Buffer.from(token);
    if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) return { error: 'not allowed' };
    if (!READS.includes(q.read)) return { error: 'There is no request called that.' };
    log('read ' + q.read);
    try { return { result: await read(q.read) }; } catch (e) { return { error: '454 Design didn’t answer: ' + ((e && e.message) || e) }; }
  }
  function start() {
    const token = crypto.randomBytes(24).toString('hex'), at = address(crypto.randomBytes(8).toString('hex'));
    const s = net.createServer((sock) => {
      sockets.add(sock);
      let got = '', done = false;
      sock.setEncoding('utf8');
      sock.setTimeout(40000, () => sock.destroy());
      sock.on('error', () => {});
      sock.on('close', () => sockets.delete(sock));
      sock.on('data', async (d) => {                       // one request to a connection
        if (done) return;
        got += d;
        if (got.length > MAX_LINE) { done = true; sock.destroy(); return; }
        const end = got.indexOf('\n'); if (end < 0) return;
        done = true;
        const a = await answer(got.slice(0, end), token);
        if (server === s && !sock.destroyed) sock.end(JSON.stringify(a) + '\n');   // (turned off meanwhile: nothing)
      });
    });
    server = s;
    return new Promise((res, rej) => {
      s.once('error', rej);
      s.listen(at, () => {
        try { if (!at.startsWith('\\\\')) fs.chmodSync(at, 0o600); save({ on: true, address: at, token }); res(); } catch (e) { rej(e); }
      });
    });
  }
  function stop() {
    const s = server; server = null;
    for (const k of sockets) k.destroy();
    sockets.clear();
    if (s) s.close();
  }
  return {
    get on() { return on; },
    // on or off, remembered for next time. Resolves to whether it's on.
    async set(v) {
      if (!!v === on) return on;
      if (v) {
        try { await start(); on = true; }
        catch (e) { stop(); log('couldn’t start: ' + e.message); try { save({ on: false }); } catch (x) { /* nothing more to do */ } }
      } else { on = false; stop(); save({ on: false }); }
      onChange(on);
      return on;
    },
    // at start: as it was left
    async restore() {
      let was = false; try { was = JSON.parse(fs.readFileSync(file, 'utf8')).on === true; } catch (e) { /* never turned on */ }
      return was ? this.set(true) : false;
    },
    // closing the app: it stays chosen for next time, but the old address and password are gone
    quit() { if (!on) return; on = false; stop(); try { save({ on: true }); } catch (e) { /* closing anyway */ } },
  };
}
module.exports = { createAiAccess, READS };
