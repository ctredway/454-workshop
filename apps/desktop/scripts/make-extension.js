// The Claude extension: 454-workshop.mcpb, which Claude's desktop app installs when it's opened. It's a zip of a
// description (manifest.json), the helper (src/ai/claude-helper.js) and the icon. Written here, files stored as they are.
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');

const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? (n >>> 1) ^ 0xedb88320 : n >>> 1; return n >>> 0; });
const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function zip(files) {                                       // [[name, Buffer]]
  const body = [], list = []; let at = 0;
  for (const [name, data] of files) {
    const n = Buffer.from(name), h = Buffer.alloc(26);      // what both headers share, from "version needed" on
    h.writeUInt16LE(20, 0); h.writeUInt16LE(0x0800, 2);     // (names are UTF-8; not compressed)
    h.writeUInt16LE(0x21, 8);                               // 1 January 1980: the same files make the same zip
    h.writeUInt32LE(crc32(data), 10); h.writeUInt32LE(data.length, 14); h.writeUInt32LE(data.length, 18); h.writeUInt16LE(n.length, 22);
    body.push(Buffer.from([0x50, 0x4b, 3, 4]), h, n, data);
    const tail = Buffer.alloc(14); tail.writeUInt32LE(at, 10);
    list.push(Buffer.from([0x50, 0x4b, 1, 2, 20, 0]), h, tail, n);
    at += 30 + n.length + data.length;
  }
  const dir = Buffer.concat(list), end = Buffer.alloc(18);
  end.writeUInt16LE(files.length, 4); end.writeUInt16LE(files.length, 6); end.writeUInt32LE(dir.length, 8); end.writeUInt32LE(at, 12);
  return Buffer.concat([...body, dir, Buffer.from([0x50, 0x4b, 5, 6]), end]);
}
function helper(version) { return fs.readFileSync(path.join(root, 'src', 'ai', 'claude-helper.js'), 'utf8').replace('__VERSION__', version); }
function manifest(version, js) {
  return {
    manifest_version: '0.3', name: '454-workshop', display_name: '454 Workshop', version,
    description: 'Lets Claude read the drawing open in 454 Design, to look a job over before it’s cut. It can’t change anything or move a machine.',
    author: { name: '454 Workshop', url: 'https://454workshop.com' }, homepage: 'https://454workshop.com', license: 'MIT', icon: 'icon.png',
    server: { type: 'node', entry_point: 'server/claude-helper.js', mcp_config: { command: 'node', args: ['${__dirname}/server/claude-helper.js'] } },
    tools: [...js.matchAll(/^ {2}\['\w+', '(read_\w+)', '([^']+)'/gm)].map((m) => ({ name: m[1], description: m[2] })),
    compatibility: { platforms: ['win32', 'linux'] },
  };
}
function makeExtension(file, version) {
  const js = helper(version);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, zip([['manifest.json', Buffer.from(JSON.stringify(manifest(version, js), null, 2))], ['server/claude-helper.js', Buffer.from(js)],
    ['icon.png', fs.readFileSync(path.join(root, 'src', 'assets', 'icon.png'))]]));
}
module.exports = { makeExtension, helper };
