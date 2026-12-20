// Libraries the pages load from another company's server (a CDN) are locked to the exact file: the browser checks each
// against its fingerprint (integrity) and won't run one that was changed. Control's page drives a machine.
//   node --test 'apps/control/test/*.test.mjs'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
const at = (p) => new URL('../../../' + p, import.meta.url);
const read = (p) => fs.readFileSync(at(p), 'utf8');
const SHA = /^sha384-[A-Za-z0-9+/]{64}$/;

for (const page of ['index.html', 'design.html', 'gcode-inspector.html'])
  test(page + ': every script from another server carries its fingerprint', () => {
    const tags = read(page).match(/<script[^>]*\ssrc="https?:[^>]*>/g) || [];
    assert.ok(tags.length, 'found some');
    for (const t of tags) {
      assert.match((/integrity="([^"]+)"/.exec(t) || [])[1] || '', SHA, t);
      assert.match(t, /crossorigin="anonymous"/, t);
    }
  });
test('Design: the libraries it fetches when needed carry theirs, set before the address', () => {
  const js = read('design.html');
  for (const [name, set] of [['SQLJS_SRI', /sc\.integrity = SQLJS_SRI; sc\.crossOrigin = 'anonymous'; \}[^\n]*\n\s*sc\.src = SQLJS_BASE/], ['WOOD_THREE_SRI', /s\.integrity = WOOD_THREE_SRI; s\.crossOrigin = 'anonymous'; \}[^\n]*\n\s*s\.src = WOOD_THREE_SRC/]]) {
    assert.match((new RegExp('var ' + name + " = '([^']+)'").exec(js) || [])[1] || '', SHA, name);
    assert.match(js, set);
  }
});
// the desktop app's copies are the same files, from npm: where they're installed, the fingerprints must be theirs
for (const [lib, f] of [['three.js', 'three/build/three.min.js'], ['opentype.js', 'opentype.js/dist/opentype.min.js'], ['sql.js', 'sql.js/dist/sql-wasm.js']]) {
  const from = ['apps/desktop/node_modules/', 'node_modules/'].map((d) => at(d + f)).find((u) => fs.existsSync(u));
  test(lib + ': the fingerprint is the npm copy\u2019s', { skip: !from && 'not installed here' }, () => {
    const sri = 'sha384-' + crypto.createHash('sha384').update(fs.readFileSync(from)).digest('base64');
    assert.ok(read('design.html').includes(sri), sri);
  });
}
