// Serves the built website (site-dist/, from node site/build.js) on this computer, to try it before it goes live:
//   node site/build.js && node site/serve.js       then open http://localhost:8454/
// Pages that load scripts or 3D files (the gadgets) can't be opened as files: they need a server, as the real
// site is. Only this computer can reach it. Ctrl+C stops it.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'site-dist'), port = Number(process.env.PORT) || 8454;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.woff2': 'font/woff2' };
// The file an address asks for, as Cloudflare finds it: /folder/ is its index.html, and /docs/page is page.html.
// {file}, {to} (a folder without its last slash), or {status}. Nothing outside the website's own folder.
function find(url, root){
  let p;
  try { p = decodeURIComponent(url.split('?')[0]); } catch (e) { return { status: 400 }; }
  if (p.includes('\0')) return { status: 400 };
  p = '/' + p.replace(/^[\\/]+/, '');                       // "//name/" in a redirect would be another website
  let f = path.join(root, p.endsWith('/') ? p + 'index.html' : p);
  if (f !== root && !f.startsWith(root + path.sep)) return { status: 403 };   // (root + a slash: not "site-dist-old" beside it)
  if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
  if (!fs.existsSync(f)) return { status: 404 };
  if (fs.statSync(f).isDirectory()) return { to: encodeURI(p) + '/' };
  return { file: f };
}
module.exports = { find };
if (require.main === module){
  if (!fs.existsSync(root)) { console.error('Build the site first: node site/build.js'); process.exit(1); }
  http.createServer((req, res) => {
    const r = find(req.url, root);
    if (r.to) { res.writeHead(301, { Location: r.to }); return res.end(); }
    if (r.status) { res.writeHead(r.status, { 'Content-Type': 'text/plain' }); return res.end(r.status === 404 ? 'Not found' : 'Not allowed'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(r.file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(r.file).pipe(res);
  }).listen(port, '127.0.0.1', () => console.log('The website is at http://localhost:' + port + '/  (the parts bin: http://localhost:' + port + '/gadgets/parts-bin/). Ctrl+C stops it.'));
}
