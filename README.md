# Kitsumi word packs (Advanced scanning)

Downloaded by the Kitsumi browser extension only when a user installs one in
the Dict tab (Advanced scanning). Each file is a gzip'd list, one word form per
line, `form<TAB>flags` - no definitions.

| File | Built from | Source version | Licence |
| :--- | :--- | :--- | :--- |
| scan-ja-2.tsv.gz | JMdict, by the Electronic Dictionary Research and Development Group (EDRDG) - https://www.edrdg.org/ | JMdict of 2026-12-02 | CC BY-SA 4.0 |
| scan-zh-2.tsv.gz | CC-CEDICT, published by MDBG - https://cc-cedict.org/ | CC-CEDICT of 2026-12-02 | CC BY-SA 4.0 |

These packs use the EDRDG dictionary files in conformance with the Group's
licence (https://www.edrdg.org/edrdg/licence.html) and CC-CEDICT under its
licence. Being derived from CC BY-SA works, the packs are shared under
**CC BY-SA 4.0** (https://creativecommons.org/licenses/by-sa/4.0/). No
copyright is claimed over the data itself.

`index.json` names the current version of each pack with its SHA-256; the
extension reads it to install the newest version and to offer updates (at most
weekly, only while a pack is installed).

## Flags (Japanese)

`1` ichidan verb, `5` godan verb, `k` 来る, `s` する verb, `z` ずる verb,
`i` i-adjective, `S` noun that takes する, `p` particle, `c` common form
(JMdict priority news1 / ichi1 / spec1 / spec2 / gai1).

## Updating (monthly, by itself)

The JMdict licence asks software that uses the data to keep it current. On the
2nd of every month a GitHub job (`.github/workflows/refresh.yml`) downloads the
latest JMdict and CC-CEDICT, builds the packs with `tools/refresh.js` and
publishes what changed: a new file with the next version number, `index.json`
and the dates above. A build that lost many words is not published.

Version 1 and the newest two files of each pack are kept.
To run it at once: Actions, "Refresh the word packs", Run workflow.
