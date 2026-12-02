// Builds the Chinese Advanced scanning word pack (packs/scan-zh-<v>.tsv.gz + index.json).
// Source: CC-CEDICT (MDBG, CC BY-SA 4.0) - https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.txt.gz
// Usage: node tools/packs/build-zh.js <path to cedict .txt.gz>
// Line: word<TAB> (both the traditional and the simplified headword; no flags yet).
const fs = require('fs'), zlib = require('zlib');
const txt = zlib.gunzipSync(fs.readFileSync(process.argv[2])).toString('utf8');
const set = new Set();
let n = 0;
for (const line of txt.split('\n')) {
  if (!line || line[0] === '#') continue;
  const m = /^(\S+) (\S+) \[/.exec(line);
  if (!m) continue;
  n++;
  for (const w of [m[1], m[2]]) if (/[㐀-鿿]/.test(w) && w.length <= 12) set.add(w);
}
const lines = Array.from(set, (w) => w + '\t').sort();
const gz = zlib.gzipSync(Buffer.from(lines.join('\n') + '\n', 'utf8'), { level: 9 });
const date = ((txt.match(/#! date=(\d{4}-\d{2}-\d{2})/) || [])[1]) || '';
require('./pack-index.js')('zh', gz, { forms: lines.length, date, source: 'CC-CEDICT (MDBG), CC BY-SA 4.0' });
console.log(JSON.stringify({ entries: n, words: lines.length, gz: gz.length, date }));
