// check.mjs <file.omd> — run the REAL osionos .omd codec (src/features/page-file/model/pageFileCodec.ts)
// and the markdown engine on one file, read-only. Prints: frontMatterError, meta/patch, the block
// tree, raw syntax left over after the inline render, and round-trip stability.
// Env: OSIONOS_APP (required) = the osionos app checkout; OUT = a dir to write blocks.json and
// <name>.roundtrip.omd into (optional).
// Exit: 0 clean | 1 front matter error or unstable round trip | 2 leftovers or a lossy body only.
//
// Caveat: "leftover" is a regex over the inline AST's text nodes, so it over-reports text that
// legitimately contains `**`, a backtick or `<x` (e.g. prose ABOUT Markdown) and under-reports
// a construct the parser turned into the wrong node (a link that should have been an image).
// The "renders the same" line compares the engine's own HTML (develop's LF43 rendersTheSame
// idea): a construct both renders drop is invisible to it.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { basename, join } from "node:path";
import { lintOmd } from "../../skills/asap-omd-authoring/scripts/omd-lint.mjs";

const APP = process.env.OSIONOS_APP;
if (!APP) { console.error("set OSIONOS_APP to an osionos app checkout"); process.exit(64); }
const { fileToPage, pageToFile } = await import(`${APP}/src/features/page-file/model/pageFileCodec.ts`);
const { splitFrontMatter } = await import(`${APP}/src/features/page-file/model/frontMatter.ts`);
const { parse, parseInline, renderHtml } = await import(`${APP}/packages/markdown-engine/index.ts`);

const path = process.argv[2];
if (!path) { console.error("usage: check.mjs <file.omd>"); process.exit(64); }
// The desktop store reads a BOM and CRLF leniently (apps/osionos-electron/native/workspaceFs.mjs:66-70).
const text = readFileSync(path, "utf8").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");

const parsed = fileToPage(text);
const split = splitFrontMatter(text);
console.log(`file: ${basename(path)} | bytes ${Buffer.byteLength(text)}`);
console.log("frontMatterError:", parsed.frontMatterError ?? null);
console.log("meta:", JSON.stringify({ ...parsed.meta, blocks: parsed.meta.blocks ? `<overlay ${Object.keys(parsed.meta.blocks).length} entries>` : undefined }));
const unknownKeys = Object.keys(split.meta).filter((k) => !(k in parsed.meta) && k !== "media_note");
if (unknownKeys.length) console.log("front-matter keys the codec ignores or dropped as invalid:", unknownKeys.join(", "));
if (split.present && split.meta.id === undefined) console.log("note: no `id:` — the app writes one into the file on adoption (desktop pageFiles.mjs adopt)");
if (parsed.attributeDrops) console.log("attributeDrops:", JSON.stringify(parsed.attributeDrops));

// ---- block tree -------------------------------------------------------------------------------
const INLINE_TYPES = new Set(["paragraph", "heading_1", "heading_2", "heading_3", "heading_4", "heading_5", "heading_6",
  "bulleted_list", "numbered_list", "to_do", "toggle", "quote", "callout", "image", "video", "audio", "file"]);
const ATTRS = ["language", "widthRatio", "color", "checked", "headingLevel", "asset", "mediaAlt", "fileName", "databaseId",
  "viewId", "recordLimit", "buttonLabel", "buttonHref", "buttonVariant", "boardSlug", "embedHeight", "drawHeight", "style", "listStyle"];
const short = (v, n = 60) => { const s = typeof v === "string" ? v : JSON.stringify(v); return s.length > n ? `${s.slice(0, n)}…` : s; };
const flat = [];
const walk = (blocks, depth, prefix) => blocks.forEach((b, i) => { flat.push({ depth, path: `${prefix}${i}`, b }); walk(b.children ?? [], depth + 1, `${prefix}${i}.`); });
walk(parsed.content, 0, "");
console.log("\n-- blocks (path type {attrs} | content) --");
for (const { depth, path: p, b } of flat) {
  const attrs = ATTRS.filter((k) => b[k] !== undefined).map((k) => `${k}=${short(b[k], 40)}`);
  if (b.tableData) attrs.push(`table=${b.tableData.length}x${b.tableData[0]?.length ?? 0}`, `align=${short(b.tableConfig?.columnAlignments ?? [])}`);
  console.log(`${"  ".repeat(depth)}${p} ${b.type}${attrs.length ? ` {${attrs.join(" ")}}` : ""} | ${short((b.content ?? "").replace(/\n/g, "⏎"), 70)}`);
}
const counts = flat.reduce((m, { b }) => m.set(b.type, (m.get(b.type) ?? 0) + 1), new Map());
console.log(`TOTAL ${flat.length} blocks (top-level ${parsed.content.length}) | ${[...counts].map(([t, n]) => `${t}:${n}`).join(" ")}`);

// ---- leftovers after the inline render ---------------------------------------------------------
const RAW = [
  [/\*\*|~~|==|\|\|/, "emphasis marker"], [/\]\(|!\[/, "link/image syntax"], [/`/, "backtick"],
  [/<\/?[A-Za-z][A-Za-z0-9-]*(\s|>|\/)/, "html tag"], [/\[\/?(b|i|s|u|mark|code|color|bg)(=[^\]]*)?\]/, "bracket tag"],
  [/\[\[page:/, "page link"], [/\{\{|\}\}/, "variable braces"], [/^:::/m, "container fence"],
  [/\{(width|align|w|h)=/, "attribute braces"], [/^\s*(#{1,6}\s|>\s?|[-*+]\s|\d+[.)]\s)/m, "block marker inside inline text"],
];
const textsOf = (nodes, out = []) => { for (const n of nodes) { if (n.type === "text") out.push(n.value); if (Array.isArray(n.children)) textsOf(n.children, out); } return out; };
const nodeKinds = (nodes, out = new Set()) => { for (const n of nodes) { out.add(n.type); if (Array.isArray(n.children)) nodeKinds(n.children, out); } return out; };
const leftovers = [];
const kinds = new Set();
let images = 0, links = 0;
for (const { path: p, b } of flat) {
  if (b.type === "image" && b.asset) images += 1;
  const strings = INLINE_TYPES.has(b.type) ? [b.content ?? ""] : [];
  if (b.type === "table_block") strings.push(...(b.tableData ?? []).flat());
  for (const s of strings) {
    if (!s) continue;
    const nodes = s.split("\n").flatMap((line) => parseInline(line)); // EditableContent renders line by line
    nodeKinds(nodes).forEach((k) => kinds.add(k));
    const html = s.split("\n").map((line) => renderHtml([{ type: "paragraph", children: parseInline(line) }])).join("");
    images += (html.match(/<img /g) ?? []).length; links += (html.match(/<a /g) ?? []).length;
    for (const t of textsOf(nodes)) for (const [re, what] of RAW) if (re.test(t)) leftovers.push(`${p} ${b.type}: ${what}: ${short(t, 70)}`);
  }
}
console.log(`\ninline node kinds seen: ${[...kinds].sort().join(", ") || "none"} | images ${images} | links ${links}`);
console.log("LEFTOVER raw syntax:", leftovers.length ? `\n  ${leftovers.join("\n  ")}` : "none");

// ---- the harness lint, reported beside the codec so the two can be compared -------------------
const traps = lintOmd(text);
console.log("LINT (omd-lint.mjs):", traps.length ? `\n  ${traps.map((t) => `line ${t.line} ${t.code}`).join("\n  ")}` : "clean");

// ---- round trip --------------------------------------------------------------------------------
// Key order is not content: the overlay re-applies extras in EXTRA_BLOCK_KEYS order, so compare
// canonically (sorted keys), as the desktop store does (apps/osionos-electron/native/pageFiles.mjs canonical()).
const canonical = (v) => Array.isArray(v) ? `[${v.map(canonical).join(",")}]` : v && typeof v === "object" ? `{${Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(",")}}` : JSON.stringify(v) ?? "null";
const strip = (blocks) => blocks.map(({ id, children, ...rest }) => ({ ...rest, ...(children ? { children: strip(children) } : {}) }));
const page = { _id: parsed.meta.id ?? "check-page", workspaceId: "check-ws", title: "Untitled", ...parsed.patch, content: parsed.content };
const out1 = pageToFile(page);
const again = fileToPage(out1);
const out2 = pageToFile({ ...page, ...again.patch, content: again.content });
const stable = canonical(strip(parsed.content)) === canonical(strip(again.content));
const idsKept = canonical(parsed.content) === canonical(again.content);
const body1 = splitFrontMatter(out1).body;
const bodyIdentical = body1 === split.body;
const rendersSame = renderHtml(parse(split.body)) === renderHtml(parse(body1));
console.log(`\nround trip: blocks stable ${stable} | ids kept ${idsKept} | second write byte-identical ${out1 === out2}`);
console.log(`body: rewritten identically ${bodyIdentical} | renders the same after a save ${rendersSame}`);
if (!bodyIdentical) {
  const a = split.body.split("\n"), c = body1.split("\n");
  const at = a.findIndex((line, i) => line !== c[i]);
  console.log(`  first differing body line ${at + 1}:\n    file: ${short(JSON.stringify(a[at] ?? "<eof>"), 100)}\n    save: ${short(JSON.stringify(c[at] ?? "<eof>"), 100)}`);
}
if (process.env.OUT) {
  mkdirSync(process.env.OUT, { recursive: true });
  const stem = basename(path).replace(/\.omd$/i, "");
  writeFileSync(join(process.env.OUT, `${stem}.blocks.json`), JSON.stringify(parsed.content, null, 1));
  writeFileSync(join(process.env.OUT, `${stem}.roundtrip.omd`), out1);
}
const hard = parsed.frontMatterError !== null || !stable || out1 !== out2;
const soft = leftovers.length > 0 || !rendersSame; // the codec alone decides; the lint is reported above
console.log(`VERDICT: ${hard ? "FAIL" : soft ? "WARN" : "PASS"}`);
process.exit(hard ? 1 : soft ? 2 : 0);
