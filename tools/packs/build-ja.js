// Builds the Japanese Advanced scanning word pack (packs/scan-ja-<v>.tsv.gz + index.json).
// Source: JMdict (EDRDG, CC BY-SA 4.0) - http://ftp.edrdg.org/pub/Nihongo/JMdict_e.gz
// Usage: node tools/packs/build-ja.js <path to JMdict_e.gz>
// Line: form<TAB>flags. Flags: 1 ichidan, 5 godan, k kuru, s suru-verb (ends in する),
//   z zuru, i i-adjective, S noun that takes する, p particle, c common form.
const fs = require('fs'), zlib = require('zlib');
const xml = zlib.gunzipSync(fs.readFileSync(process.argv[2])).toString('utf8');
const COMMON = /news1|ichi1|spec1|spec2|gai1/;
const flagsOf = (pos) => {
  let f = '';
  if (/&v1(-s)?;/.test(pos)) f += '1';
  if (/&v5[a-z-]*;/.test(pos)) f += '5';
  if (/&vk;/.test(pos)) f += 'k';
  if (/&vs-[is];/.test(pos)) f += 's';
  if (/&vz;/.test(pos)) f += 'z';
  if (/&adj-ix?;/.test(pos)) f += 'i';
  if (/&vs;/.test(pos)) f += 'S';
  if (/&prt;/.test(pos)) f += 'p';
  return f;
};
const map = new Map();
const add = (form, f) => { const o = map.get(form) || ''; let n = o; for (const ch of f) if (!n.includes(ch)) n += ch; map.set(form, n); };
let n = 0;
for (const m of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
  const e = m[1]; n++;
  const pos = (e.match(/<pos>[^<]*<\/pos>/g) || []).join('');
  const f = flagsOf(pos);
  for (const k of e.matchAll(/<k_ele>([\s\S]*?)<\/k_ele>/g)) {
    const b = k[1], form = (b.match(/<keb>([^<]*)<\/keb>/) || [])[1];
    if (!form || /&sK;/.test(b)) continue;
    add(form, f + (COMMON.test((b.match(/<ke_pri>[^<]*/g) || []).join('')) ? 'c' : ''));
  }
  for (const r of e.matchAll(/<r_ele>([\s\S]*?)<\/r_ele>/g)) {
    const b = r[1], form = (r[1].match(/<reb>([^<]*)<\/reb>/) || [])[1];
    if (!form || /&sk;/.test(b)) continue;
    add(form, f + (COMMON.test((b.match(/<re_pri>[^<]*/g) || []).join('')) ? 'c' : ''));
  }
}
const lines = Array.from(map, ([k, v]) => k + '\t' + v).sort();
const gz = zlib.gzipSync(Buffer.from(lines.join('\n') + '\n', 'utf8'), { level: 9 });
const date = ((xml.match(/JMdict created: (\d{4}-\d{2}-\d{2})/) || [])[1]) || '';
require('./pack-index.js')('ja', gz, { forms: lines.length, date, source: 'JMdict (EDRDG), CC BY-SA 4.0' });
console.log(JSON.stringify({ entries: n, forms: lines.length, gz: gz.length, date }));
