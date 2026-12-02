// Monthly refresh of the word packs (.github/workflows/refresh.yml):
//   node tools/refresh.js <JMdict_e.gz> <cedict.txt.gz>
// Builds both packs, refuses one that lost many words (a cut download, a changed format), updates the README's
// dates and drops old files: version 1 (built into Kitsumi as the fallback) and the newest two stay.
const fs = require('fs'), path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), PACKS = path.join(ROOT, 'packs'), README = path.join(ROOT, 'README.md');
const index = () => JSON.parse(fs.readFileSync(path.join(PACKS, 'index.json'), 'utf8')).packs;
const before = index();
execFileSync(process.execPath, [path.join(__dirname, 'packs', 'build-ja.js'), process.argv[2]], { stdio: 'inherit' });
execFileSync(process.execPath, [path.join(__dirname, 'packs', 'build-zh.js'), process.argv[3]], { stdio: 'inherit' });
const after = index();
let md = fs.readFileSync(README, 'utf8');
for (const [lang, name] of [['ja', 'JMdict'], ['zh', 'CC-CEDICT']]) {
  const a = before[lang], b = after[lang];
  if (b.forms < a.forms * 0.98 || b.forms > a.forms * 1.2) throw new Error(`${lang}: ${a.forms} -> ${b.forms} words, not published`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date) || b.date < a.date) throw new Error(`${lang}: source date "${b.date}" after ${a.date}`);
  const was = md;
  md = md.replace(new RegExp(`([|] )scan-${lang}-[0-9]+[.]tsv[.]gz( [|].*[|] ${name} of )[0-9-]{10}`), `$1${b.file}$2${b.date}`);
  if (md === was && a.file !== b.file) throw new Error(`README: no row for ${lang}`);
  for (const f of fs.readdirSync(PACKS)) {
    const m = new RegExp(`^scan-${lang}-([0-9]+)[.]tsv[.]gz$`).exec(f);
    if (m && +m[1] !== 1 && +m[1] < b.v - 1) fs.unlinkSync(path.join(PACKS, f));
  }
}
fs.writeFileSync(README, md);
