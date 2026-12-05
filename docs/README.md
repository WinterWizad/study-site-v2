# Document pages

Each unit here is a study `.docx` converted to markdown. The build renders
`docs/<subject>/unit-<n>.md` as the unit page — the document itself, nothing
added — and keeps the older teaching notes on `/<subject>/unit-<n>-notes.html`.

## Adding or refreshing a unit

```bash
cd study-site-v2
node tools/docx-to-md.mjs --zip "..\bi zip.zip" --entry "unit 2.docx" \
     --out docs/bi/unit-2.md --assets docs/bi/assets --slug "unit-2"
npm run build
```

- `--zip` is the archive holding the `.docx` (the inner file is itself a zip).
- `--entry` is the file name inside that archive.
- `--out` is the markdown the build reads.
- `--assets` is where diagrams are written; `--slug` names them.

The converter needs no npm packages: `tools/docx-reader.mjs` reads the DOCX
zip with `node:zlib` and walks `word/document.xml`.

## Rules the converter follows

| In the document | On the page |
|---|---|
| `Part A:` / `Section A:` | section heading (H2) |
| `Q1.` / `Q.` | question heading (H3) |
| `1.` / `A.` / `a.` labels | sub headings (H4 / H5) |
| `Answer:` | answer label |
| numbered lists | markdown lists |
| tables | markdown tables |
| diagrams | images extracted to `assets/` |

Nothing is invented. If the document has no hooks, traps or emoji, neither
does the page.

## Current state

| Subject | Units converted |
|---|---|
| Business Intelligence | Unit 1 |
