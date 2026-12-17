#!/usr/bin/env node
// omd-lint.mjs — check ASAP .omd page files before the app reads them. Zero dependencies, offline.
//   node scripts/omd-lint.mjs page.omd [more.omd ...]    exit 0 clean, 1 findings, 64 usage
//   node scripts/omd-lint.mjs --self-test                 exit 0 when every rule fires as expected
// The front-matter half reproduces the codec's split (frontMatter.ts: one `key: <JSON>` per line,
// one bad line drops the whole block) and the value checks of pageFileMeta.ts and the overlay guard. The body rules catch constructs the codec reads without an
// error but misreads, drops, or rewrites on the app's next save; each was measured with the real
// codec (osionos develop 78365f49f, markdown-engine 2919679, 2026-12-17).
// Caveat: the body rules are line patterns, not a parse. They miss a trap split across lines or
// hidden inside a construct they do not track (a `$` pair inside a table cell is seen, one spread
// over two lines is not), and can flag text meant literally. A clean result means "none of the
// known traps", not "renders exactly as intended": open the page in ASAP to be sure.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const KEY = /^[A-Za-z_][A-Za-z0-9_]*$/;
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const ENUMS = {
  surface: ["page", "agent", "home", "folder", "wiki", "app", "code"],
  visibility: ["private", "shared", "public"],
  template_surface: ["profile", "marketplace-app"],
  cover_width: ["full", "content"],
};
const STRINGS = ["id", "title", "icon", "cover", "database_id", "updated"];
const BOOLS = ["template", "template_default"];
const KNOWN_KEYS = new Set([...STRINGS, ...BOOLS, ...Object.keys(ENUMS), "cover_position", "cover_height",
  "recurrence", "properties", "blocks", "media_note",
  "sort_order", "archived_at", "updated_at", "version", "asap_content", "asap_body_hash"]);
const CALLOUT_KINDS = new Set(["note", "info", "tip", "success", "warning", "danger", "important", "warn",
  "caution", "attention", "error", "err", "bug", "failure", "idea", "hint", "check", "done", "ok",
  "question", "example", "quote"]);
const HTML_BLOCK = /^\s*<\/?(address|article|aside|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|nav|noframes|ol|optgroup|option|p|param|pre|section|source|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul|video|audio|img|picture|embed|object|svg)[\s>/]/i;
const MEDIA_EXACT = /^<(video|audio) src="[^"]*"( data-caption="[^"]*")?><\/\1>$|^<object data="[^"]*"( title="[^"]*")?><\/object>$/;
const RECURRENCE = ["none", "day", "week", "month"];
const PROPERTY_TYPES = ["text", "date", "select", "url", "number", "checkbox", "relation", "email", "phone", "person", "multi_select", "status"];
const isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
const LIST = /^(\s*)([-*+]|\d+[.)])\s/;

/** Same verdicts as the codec's splitFrontMatter: { meta, body, error, bodyLine }. */
export function splitFrontMatter(text) {
  if (!text.startsWith("---\n")) return { meta: {}, body: text, error: null, bodyLine: 1 };
  const lines = text.split("\n");
  const meta = {};
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (line === "---") {
      const skip = lines[i + 1] === "" ? 2 : 1;
      return { meta, body: lines.slice(i + skip).join("\n"), error: null, bodyLine: i + skip + 1 };
    }
    if (line.trim() === "") continue;
    const sep = line.indexOf(": ");
    const key = sep === -1 ? "" : line.slice(0, sep);
    let what = null;
    if (sep === -1) what = 'missing ": "';
    else if (!KEY.test(key)) what = `bad key "${key}"`;
    else if (FORBIDDEN_KEYS.has(key)) what = `forbidden key "${key}"`;
    else if (Object.hasOwn(meta, key)) what = `duplicate key "${key}"`;
    else { try { meta[key] = JSON.parse(line.slice(sep + 2)); } catch { what = "value is not JSON"; } }
    if (what) return { meta: {}, body: text, error: `line ${i + 1}: ${what}`, bodyLine: 1 };
  }
  return { meta: {}, body: text, error: "no closing ---", bodyLine: 1 };
}

function metaFindings(meta) {
  const out = [];
  const add = (severity, code, message, fix) => out.push({ line: 1, severity, code, message, fix });
  const dropped = (key, rule) => add("error", "meta-dropped", `${key}: ${rule}; the app ignores this value`, `write ${key} as ${rule}`);
  for (const k of STRINGS) if (k in meta && !(typeof meta[k] === "string" && meta[k].length <= 4096)) dropped(k, "a JSON string");
  for (const k of BOOLS) if (k in meta && typeof meta[k] !== "boolean") dropped(k, "true or false");
  for (const [k, allowed] of Object.entries(ENUMS)) if (k in meta && !allowed.includes(meta[k])) dropped(k, `one of ${allowed.map((v) => `"${v}"`).join(", ")}`);
  if ("cover_position" in meta && !(typeof meta.cover_position === "number" && meta.cover_position >= 0 && meta.cover_position <= 100)) dropped("cover_position", "a number from 0 to 100");
  if ("cover_height" in meta && typeof meta.cover_height !== "number") dropped("cover_height", "a number (clamped to 120-640)");
  if ("recurrence" in meta && !(isRecord(meta.recurrence) && RECURRENCE.includes(meta.recurrence.every))) dropped("recurrence", '{"every": "none" | "day" | "week" | "month"}');
  if ("properties" in meta) {
    if (!Array.isArray(meta.properties)) dropped("properties", "a JSON array of {key, label, type, value}");
    else meta.properties.forEach((p, n) => {
      if (!(isRecord(p) && typeof p.key === "string" && typeof p.label === "string")) add("error", "property-dropped", `properties[${n}] lacks a string key or label, so the app drops it`, 'write {"key": "status", "label": "Status", "type": "status", "value": "Doing"}');
      else if ("type" in p && !PROPERTY_TYPES.includes(p.type)) add("warn", "property-type-dropped", `properties[${n}].type "${p.type}" is not a property type; the app drops the type`, `use one of ${PROPERTY_TYPES.join(", ")}`);
    });
  }
  if ("blocks" in meta && !(isRecord(meta.blocks) && Object.values(meta.blocks).every((e) => e && typeof e.t === "string" && typeof e.id === "string"))) {
    add("error", "overlay-rejected", "a blocks: entry lacks a string t or id, so the WHOLE overlay is ignored", "give every entry {\"t\": <block type>, \"id\": <unique id>} or delete blocks:");
  }
  for (const k of Object.keys(meta)) if (!KNOWN_KEYS.has(k)) add("warn", "meta-unknown", `${k} is not an .omd key; it is dropped on the next save`, "remove it (page properties go in properties: [...])");
  if (!("title" in meta)) add("warn", "meta-no-title", "no title: the page is named after its file", 'add front matter: ---, title: "…", icon: "…", ---');
  return out;
}

// [code, severity, test(line, prev, state), message, fix]
const LINE_RULES = [
  ["dollar-pair", "error", accidentalMath,
    "two `$` on one line are read as a formula, so $1,200 and $850 become math", 'write "USD 1,200", or keep one price per line; \\$ does not help'],
  ["one-line-math", "error", (l) => /^\s*\$\$.+\$\$\s*$/.test(l), "$$formula$$ on one line can swallow the rest of the page on older app builds", "write $$, the formula, $$ on three lines"],
  ["footnote-definition", "error", (l) => /^\[\^[^\]]+\]:\s/.test(l), "footnote definitions are dropped; only the [^n] marker stays", "put the note in the text, a toggle, or a final Notes list"],
  ["html-comment", "warn", (l) => l.trimStart().startsWith("<!--"), "HTML comments are dropped silently", "delete it, or make it visible text"],
  ["raw-html", "error", (l) => HTML_BLOCK.test(l) && !MEDIA_EXACT.test(l.trim()), "an HTML block (details, div, img, table, …) shows as a visible ```html code block", "use the native block: a toggle for <details>, ![alt](url) for <img>, a pipe table for <table>"],
  ["inline-html", "warn", (l) => /<(span|a|img|font|small|abbr|cite|q|time|center)\b[^>]*>/i.test(l) && !HTML_BLOCK.test(l), "this inline HTML tag is shown as literal text", "use Markdown: [text](url), ![alt](url), **bold**, ==highlight=="],
  ["tab-continuation", "error", (l, p) => /^\t(?!\s*([-*+]|\d+[.)])\s)\S/.test(l) && LIST.test(p ?? ""), "a TAB line right under a list item is merged into the item's text", "keep the item on one line, or indent a child by 2 spaces after a blank line"],
  ["fence-in-list", "error", (l, p, s) => /^ {2,}(```|~~~)/.test(l) && s.lastTop === "list", "a code block inside a list item gains 2 spaces of indentation on every save", "put the code block at top level after the list, or inside a toggle"],
  ["attribute-braces", "error", (l) => /\)\{[a-z]+=/.test(l), "{width=…} after an image is shown as text; Markdown cannot size an image", "remove it; size images with the blocks: overlay (mediaWidth)"],
  ["callout-fold", "warn", (l) => /^>\s*\[![^\]]+\][+-]/.test(l), "callouts never fold; the +/- becomes part of the title", "use a toggle (> [>] Summary) for collapsible content"],
  ["callout-kind", "warn", (l) => { const m = /^>\s*\[!([^\]\s]+)\]/.exec(l); return Boolean(m) && /^[\x20-\x7e]+$/.test(m[1]) && !CALLOUT_KINDS.has(m[1].toLowerCase()); }, "unknown callout kind: it renders as a gray Note", "use note, info, tip, success, warning, danger or important"],
  ["quoted-heading", "error", (l) => /^>\s+#{1,6}\s/.test(l), "> ## text is a quote that shows the characters ## text", "for a heading that collapses write ##> text; otherwise a plain ## heading"],
  ["unknown-container", "error", (l) => /^:::\s*([A-Za-z]+)/.test(l) && !/^:::\s*(columns|column|row|stack|grid|section)\b/.test(l), "an unknown ::: container is dropped (its content stays, unstyled)", "use a callout (> [!info]) or :::columns"],
  ["hard-break", "warn", (l) => /(\\| {2,})$/.test(l) || /<br\s*\/?>/i.test(l), "a line break inside a block becomes a space on the app's next save", "split it into two blocks"],
  ["quote-multiline", "error", (l, p, s) => s.quoteKind === "quote" && s.quoteLines === 2, "a quote holds ONE paragraph: its lines merge on the next save (an attribution line included)", "one line per quote; attribution in the same line after a dash, or use a callout"],
  ["callout-blank-line", "warn", (l, p, s) => s.quoteKind === "callout" && /^>\s*$/.test(l), "a > line with nothing on it inside a callout is removed on save (an attached folder then opens the page read-only)", "write the callout's lines back to back: > - one, then > - two"],
  ["paragraph-escape", "warn", (l) => /^(:[a-z0-9_+-]+:|<kbd>|!\[[^\]]*\]\([^)]*\)\s*\S)/.test(l), "a paragraph that starts with an emoji shortcode, <kbd> or an image followed by text is escaped on save (an attached folder then opens the page read-only)", "start the line with a word: Launch day :rocket:, Press <kbd>Ctrl</kbd>"],
  ["tight-list", "warn", (l, p) => { const a = LIST.exec(l), b = LIST.exec(p ?? ""); return Boolean(a && b && a[1] === b[1]); }, "list items on adjacent lines: the app rewrites them with blank lines (an attached folder then opens the page read-only)", "put one blank line between list items"],
  ["heading-id", "warn", (l) => /^#{1,6}\s.*\{#[^}]+\}\s*$/.test(l), "{#id} on a heading is stripped", "remove it"],
  ["numbered-not-one", "warn", (l) => /^\s*\d+[.)]\s/.test(l) && !/^\s*1\.\s/.test(l), "the app writes every numbered item as 1. and numbers them itself; 2., 3. or 1) are rewritten (an attached folder then opens the page read-only)", "write 1. for every item"],
  ["inline-color", "warn", (l) => /\[(color|bg)=[^\]]+\]/.test(l), "inline colour is a fixed hex: it fails contrast in light or dark theme", "carry meaning with a callout kind or plain words instead"],
  ["image-no-alt", "warn", (l) => /!\[\]\(/.test(l), "an image without alt text", "describe what the image shows: ![Parabola crossing the x-axis twice](…)"],
  ["vague-link", "warn", (l) => /\[(here|click here|this|link|this link|read more)\]\(/i.test(l), "link text does not name its destination", "write the destination as the link text"],
  ["image-source", "warn", (l) => /!\[[^\]]*\]\((?!https:|data:)[^)]+\)/.test(l), "only https: and data: images are certain to show (ASAP Local blocks other sources)", "host the image on https, or embed it as a data: URI"],
];

// The engine pairs every two `$` on a line as inline math, intended or not. A pair whose closing
// `$` follows a space or precedes a digit ("$5 and $6") was not meant as a formula.
function accidentalMath(line) {
  const text = line.replace(/`[^`]*`/g, "").replace(/\$\$/g, "");
  const at = [...text.matchAll(/\$/g)].map((m) => m.index);
  for (let k = 1; k < at.length; k += 2) if (/\s/.test(text[at[k] - 1]) || /\d/.test(text[at[k] + 1] ?? "")) return true;
  return false;
}

/** Findings for one file's text: [{ line, severity, code, message, fix }]. O(lines). */
export function lintOmd(raw) {
  const text = raw.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const split = splitFrontMatter(text);
  const out = [];
  if (split.error) out.push({ line: 1, severity: "error", code: "front-matter", message: `front matter ${split.error}: ALL of it is ignored (title, icon lost)`, fix: 'one key: <JSON> per line, strings in double quotes: title: "Roadmap"' });
  else out.push(...metaFindings(split.meta));
  const lines = split.body.split("\n");
  const at = (i) => split.bodyLine + i;
  const first = lines.findIndex((l) => l.trim() !== "");
  const RULE = /^(-{3,}|\*{3,}|_{3,}|\+{3})$/;
  // A broken front matter is itself a leading rule pair: report it once, as front-matter.
  if (!split.error && first >= 0 && RULE.test(lines[first].trim()) && lines.slice(first + 1).some((l) => RULE.test(l.trim()))) {
    out.push({ line: at(first), severity: "error", code: "body-starts-with-rule", message: "a body that opens with a divider loses everything up to the next divider", fix: "start the body with text or a heading; dividers only between sections" });
  }
  const state = { fence: null, fenceLang: "", fenceLine: 0, fenceBody: [], lastTop: null, quoteKind: null, quoteLines: 0, lastHeading: 0 };
  const hasTitle = !split.error && "title" in split.meta;
  let blanks = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = /^\s*(`{3,}|~{3,})\s*([\w-]*)/.exec(line);
    if (state.fence) {
      if (fence && line.trim() === fence[1] && fence[1][0] === state.fence[0] && fence[1].length >= state.fence.length) {
        checkAppFence(state, out, at);
        state.fence = null;
      } else state.fenceBody.push(line);
      continue;
    }
    if (line.trim() === "") { blanks += 1; continue; }
    if (blanks >= 2 && i > first) out.push({ line: at(i), severity: "warn", code: "extra-blank-lines", message: `${blanks - 1} extra blank line(s) above become empty paragraphs`, fix: "keep exactly one blank line between blocks" });
    blanks = 0;
    if (/^\S/.test(line)) state.lastTop = LIST.test(line) ? "list" : "other";
    if (/^>/.test(line)) {
      if (!/^>/.test(lines[i - 1] ?? "")) { state.quoteKind = /^>\s*\[!/.test(line) ? "callout" : /^>\s*\[(\s*>\s*|toggle)\]/i.test(line) ? "toggle" : "quote"; state.quoteLines = 0; }
      state.quoteLines += 1;
    }
    const heading = /^(#{1,6})(>?)\s/.exec(line);
    if (heading) {
      const level = heading[1].length;
      if (level === 1 && hasTitle) out.push({ line: at(i), severity: "warn", code: "body-h1", message: "the front-matter title already renders as the page's h1", fix: "start sections at ##" });
      if (state.lastHeading && level > state.lastHeading + 1) out.push({ line: at(i), severity: "warn", code: "heading-skip", message: `heading jumps from h${state.lastHeading} to h${level}`, fix: "descend one level at a time" });
      state.lastHeading = level;
    }
    for (const [code, severity, test, message, fix] of LINE_RULES) if (test(line, lines[i - 1], state)) out.push({ line: at(i), severity, code, message, fix });
    if (fence) Object.assign(state, { fence: fence[1], fenceLang: fence[2], fenceLine: i, fenceBody: [] });
    state.prevSolid = line;
    if (fence && !fence[2]) out.push({ line: at(i), severity: "warn", code: "code-no-lang", message: "a code block with no language is stored as plaintext", fix: "name the language: ```python, ```bash, ```json …" });
  }
  if (state.fence) out.push({ line: at(state.fenceLine), severity: "error", code: "unclosed-fence", message: "this code fence is never closed, so the rest of the page is code", fix: "close it with the same fence" });
  return out.sort((a, b) => a.line - b.line);
}

function checkAppFence(state, out, at) {
  if (!/^osi/.test(state.fenceLang)) return;
  let value = null;
  if (state.fenceLang !== "osidraw") {
    try { value = JSON.parse(state.fenceBody.join("\n")); } catch {
      out.push({ line: at(state.fenceLine), severity: "error", code: "app-fence-json", message: `the ${state.fenceLang} block is not valid JSON, so it shows as a code block`, fix: "write one JSON object, double-quoted keys" });
      return;
    }
  }
  // Caveat: compares against 2-space JSON in the author's key order; the app may also reorder keys.
  if (value !== null && state.fenceBody.join("\n") !== JSON.stringify(value, null, 2)) {
    out.push({ line: at(state.fenceLine), severity: "warn", code: "app-fence-format", message: `the app saves a ${state.fenceLang} block as 2-space indented JSON, so another layout is rewritten (an attached folder then opens the page read-only)`, fix: 'one key per line, two-space indent: {\n  "databaseId": "sys:my-tasks"\n}' });
  }
  if ((state.fenceLang === "osidb" || state.fenceLang === "osidb-page") && !(value && typeof value.databaseId === "string" && value.databaseId)) {
    out.push({ line: at(state.fenceLine), severity: "error", code: "database-id", message: "a database block without databaseId shows demo data", fix: 'reference an existing database, or a built-in source such as "sys:my-tasks"' });
  }
}

function selfTest() {
  const fm = '---\ntitle: "T"\n---\n\n';
  const cases = [
    [`${fm}## Fine\n\nA paragraph with $x^2$ math.\n\n- one\n\n- two`, []],
    ["---\ntitle: T\n---\n\nx", ["front-matter"]],
    ['---\ntitle: "T"\nsurface: "canvas"\nblocks: {"0": {"t": "paragraph"}}\n---\n\nx', ["meta-dropped", "overlay-rejected"]],
    [`${fm}The tool costs $1,200 and the other $850.`, ["dollar-pair"]],
    [`${fm}Solve $2x^2 + 3x = 5$ for $x$.`, []],
    [`${fm}Divide by $2$ instead of $2a$.`, []],
    [`${fm}Both $2 \\cdot 9 - 12 - 6$ and $2 + 4 - 6$ give 0.`, []],
    [`${fm}It costs $5 and $6.`, ["dollar-pair"]],
    [`${fm}$$x^2$$`, ["one-line-math"]],
    [`${fm}---\n\nlost\n\n---\n\nkept`, ["body-starts-with-rule"]],
    [`${fm}<details>\n<summary>Raw</summary>\n</details>`, ["raw-html"]],
    [`${fm}- a\n- b`, ["tight-list"]],
    [`${fm}> A quote.\n> — Author`, ["quote-multiline"]],
    [`${fm}> [!faq] Q\n> A`, ["callout-kind"]],
    [`${fm}# Title again`, ["body-h1"]],
    [`${fm}## A\n\n#### B`, ["heading-skip"]],
    [`${fm}\`\`\`osidb\n{"viewId": "v"}\n\`\`\``, ["app-fence-format", "database-id"]],
    [`${fm}\`\`\`osidb\n{\n  "databaseId": "sys:my-tasks"\n}\n\`\`\``, []],
    [`${fm}\`\`\`\nplain\n\`\`\``, ["code-no-lang"]],
    [`${fm}![](https://example.com/a.png)`, ["image-no-alt"]],
    [`${fm}![Chart](chart.png)`, ["image-source"]],
    [`${fm}- item\n\tmore text`, ["tab-continuation"]],
    [`${fm}7. seventh`, ["numbered-not-one"]],
    [`${fm}1. one\n\n1. two`, []],
    [`${fm}Read [here](https://example.com).`, ["vague-link"]],
    [`${fm}[color=red]x[/color]`, ["inline-color"]],
    [`${fm}one\n\n\n\ntwo`, ["extra-blank-lines"]],
    ['---\ntitle: "T"\nrecurrence: "weekly"\n---\n\nx', ["meta-dropped"]],
    ['---\ntitle: "T"\nrecurrence: {"every": "week"}\nproperties: [{"key": "s", "label": "S", "type": "status", "value": "Doing"}]\n---\n\nx', []],
    ['---\ntitle: "T"\nproperties: [{"key": "s"}]\n---\n\nx', ["property-dropped"]],
    ['---\ntitle: "T"\nproperties: [{"key": "s", "label": "S", "type": "tags"}]\n---\n\nx', ["property-type-dropped"]],
    ['---\ntitle: "T"\nblocks: []\n---\n\nx', ["overlay-rejected"]],
    [`${fm}> [!NOTE] Steps\n> - one\n>\n> - two`, ["callout-blank-line"]],
    [`${fm}:rocket: Launch day`, ["paragraph-escape"]],
    [`${fm}Launch day :rocket:`, []],
    [`${fm}+++\ntitle = "x"\n+++\n\nbody`, ["body-starts-with-rule"]],
  ];
  let failed = 0;
  for (const [input, expected] of cases) {
    const got = [...new Set(lintOmd(input).map((f) => f.code))].sort();
    const want = [...expected].sort();
    if (JSON.stringify(got) !== JSON.stringify(want)) { failed += 1; console.log(`FAIL ${JSON.stringify(input.slice(0, 60))}\n  want ${want}\n  got  ${got}`); }
  }
  console.log(failed ? `${failed} self-test case(s) failed` : `self-test: ${cases.length} cases pass`);
  return failed ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args[0] === "--self-test") process.exit(selfTest());
  if (args[0] === "--help" || args[0] === "-h") { console.log("usage: node scripts/omd-lint.mjs <file.omd> [...]   lint page files (exit 0 clean, 1 findings)\n       node scripts/omd-lint.mjs --self-test           check the rules themselves"); process.exit(0); }
  if (args.length === 0 || args.some((a) => a.startsWith("-"))) { console.error("usage: node scripts/omd-lint.mjs <file.omd> [...] | --self-test"); process.exit(64); }
  let total = 0;
  for (const path of args) {
    let findings;
    try { findings = lintOmd(readFileSync(path, "utf8")); } catch (e) { console.error(`${path}: cannot read (${e.code ?? e.message})`); process.exit(64); }
    for (const f of findings) console.log(`${path}:${f.line}: ${f.severity} ${f.code}: ${f.message}\n  fix: ${f.fix}`);
    total += findings.length;
  }
  console.log(total ? `${total} finding(s) in ${args.length} file(s)` : `clean: ${args.length} file(s), no known traps`);
  process.exit(total ? 1 : 0);
}
