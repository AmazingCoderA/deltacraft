#!/usr/bin/env node
/**
 * Build dist-xdc/deltacraft-mini.xdc — a Webxdc container (ZIP, Deflate) with
 * the single-file mini build, manifest.toml and icon.png at the root.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = join(ROOT, 'dist-xdc', 'deltacraft-mini.xdc');

const FILES = [
  ['dist-mini/index.html', 'index.html'],
  ['mini/manifest.toml', 'manifest.toml'],
  ['mini/icon.png', 'icon.png'],
  ['dist-mini/icon.svg', 'icon.svg'],
  ['dist-mini/manifest.webmanifest', 'manifest.webmanifest'],
];

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i++) crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

const now = new Date();
const time = ((now.getHours() & 0x1f) << 11) | ((now.getMinutes() & 0x3f) << 5) | (now.getSeconds() >> 1);
const day = (((now.getFullYear() - 1980) & 0x7f) << 9) | (((now.getMonth() + 1) & 0x0f) << 5) | (now.getDate() & 0x1f);

const localParts = [];
const centralParts = [];
let offset = 0;
for (const [source, name] of FILES) {
  const raw = readFileSync(join(ROOT, source));
  const compressed = deflateRawSync(raw, { level: 9 });
  const crc = crc32(raw);
  const nameBytes = Buffer.from(name, 'utf8');
  const flags = 0x0800;
  const local = Buffer.alloc(30);
  local.writeUInt32LE(0x04034b50, 0);
  local.writeUInt16LE(20, 4);
  local.writeUInt16LE(flags, 6);
  local.writeUInt16LE(8, 8);
  local.writeUInt16LE(time, 10);
  local.writeUInt16LE(day, 12);
  local.writeUInt32LE(crc, 14);
  local.writeUInt32LE(compressed.length, 18);
  local.writeUInt32LE(raw.length, 22);
  local.writeUInt16LE(nameBytes.length, 26);
  local.writeUInt16LE(0, 28);
  localParts.push(local, nameBytes, compressed);

  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50, 0);
  central.writeUInt16LE(20, 4);
  central.writeUInt16LE(20, 6);
  central.writeUInt16LE(flags, 8);
  central.writeUInt16LE(8, 10);
  central.writeUInt16LE(time, 12);
  central.writeUInt16LE(day, 14);
  central.writeUInt32LE(crc, 16);
  central.writeUInt32LE(compressed.length, 20);
  central.writeUInt32LE(raw.length, 24);
  central.writeUInt16LE(nameBytes.length, 28);
  central.writeUInt16LE(0, 30);
  central.writeUInt16LE(0, 32);
  central.writeUInt16LE(0, 34);
  central.writeUInt16LE(0, 36);
  central.writeUInt32LE(0, 38);
  central.writeUInt32LE(offset, 42);
  centralParts.push(central, nameBytes);
  offset += local.length + nameBytes.length + compressed.length;
}

const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
const end = Buffer.alloc(22);
end.writeUInt32LE(0x06054b50, 0);
end.writeUInt16LE(FILES.length, 8);
end.writeUInt16LE(FILES.length, 10);
end.writeUInt32LE(centralSize, 12);
end.writeUInt32LE(offset, 16);
const archive = Buffer.concat([...localParts, ...centralParts, end]);
mkdirSync(dirname(OUTPUT), { recursive: true });
writeFileSync(OUTPUT, archive);
const sha = createHash('sha256').update(archive).digest('hex').slice(0, 12);
console.log(`✓ ${relative(ROOT, OUTPUT)}  ${(statSync(OUTPUT).size / 1024).toFixed(1)} kB  sha256:${sha}…`);
