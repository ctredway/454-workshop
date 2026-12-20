// site/serve.js, which shows the built website on this computer: it finds pages as Cloudflare does, and gives out
// nothing from outside the website's folder.   node --test 'apps/gadgets/test/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
const { find } = createRequire(import.meta.url)('../../../site/serve.js');

test('pages are found; nothing outside the website\u2019s folder is', (t) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'serve-')), root = path.join(tmp, 'site-dist');
  t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
  for (const f of ['site-dist/index.html', 'site-dist/docs/page.html', 'site-dist/gadgets/index.html', 'site-dist-old/secret.txt', 'outside.txt']) {
    fs.mkdirSync(path.dirname(path.join(tmp, f)), { recursive: true }); fs.writeFileSync(path.join(tmp, f), f);
  }
  const file = (u) => { const r = find(u, root); return r.file ? path.relative(root, r.file).replace(/\\/g, '/') : r; };
  assert.equal(file('/'), 'index.html');
  assert.equal(file('/docs/page'), 'docs/page.html');
  assert.equal(file('/docs/page.html?x=1'), 'docs/page.html');
  assert.equal(file('/gadgets/'), 'gadgets/index.html');
  assert.deepEqual(file('/gadgets'), { to: '/gadgets/' });
  assert.deepEqual(file('//gadgets'), { to: '/gadgets/' }, 'stays on this site');
  assert.deepEqual(file('/nope'), { status: 404 });
  assert.deepEqual(file('/%'), { status: 400 });
  for (const u of ['/../outside.txt', '/../site-dist-old/secret.txt', '/%2e%2e/site-dist-old/secret.txt', '/..%2fsite-dist-old%2fsecret.txt'])
    assert.deepEqual(file(u), { status: 403 }, u);
});
