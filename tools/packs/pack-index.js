// Shared by the pack builders: stores a built pack as packs/scan-<lang>-<v>.tsv.gz
// and records it in packs/index.json (which the extension reads to find the
// current version). Same content as the listed version -> nothing changes;
// new content -> the next version number and a new file (old files stay, so an
// older Kitsumi that pins its own checksum keeps working).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const DIR = path.join(__dirname, '..', '..', 'packs');
const INDEX = path.join(DIR, 'index.json');
module.exports = function savePack(lang, gz, meta) {
  const sha256 = crypto.createHash('sha256').update(gz).digest('hex');
  let idx = { note: 'Kitsumi Advanced scanning word packs - see README.md. CC BY-SA 4.0.', packs: {} };
  try { idx = JSON.parse(fs.readFileSync(INDEX, 'utf8')); } catch (_) {}
  const cur = idx.packs[lang];
  if (cur && cur.sha256 === sha256) { console.log(lang + ': unchanged (v' + cur.v + ')'); return cur; }
  const v = cur ? cur.v + 1 : 1;
  const file = 'scan-' + lang + '-' + v + '.tsv.gz';
  fs.writeFileSync(path.join(DIR, file), gz);
  idx.packs[lang] = Object.assign({ v, file, sha256, gz: gz.length }, meta);
  fs.writeFileSync(INDEX, JSON.stringify(idx, null, 2) + '\n');
  console.log(lang + ': v' + v + ' -> ' + file + ' (' + gz.length + ' bytes) - upload it and index.json');
  return idx.packs[lang];
};
