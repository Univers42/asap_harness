#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';

const ALLOWED_KEYS = new Set([
  'name',
  'description',
  'license',
  'compatibility',
  'metadata',
  'allowed-tools',
]);

const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function isQuoted(raw) {
  return (
    (raw.startsWith('"') && raw.endsWith('"') && raw.length >= 2) ||
    (raw.startsWith("'") && raw.endsWith("'") && raw.length >= 2)
  );
}

function unquote(raw) {
  if (raw.startsWith('"') && raw.endsWith('"') && raw.length >= 2) {
    return raw.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, '\\');
  }
  if (raw.startsWith("'") && raw.endsWith("'") && raw.length >= 2) {
    return raw.slice(1, -1).replace(/''/g, "'");
  }
  return raw;
}

function isYamlStringScalar(raw) {
  const trimmed = raw.trim();
  if (trimmed === '') return false;
  if (isQuoted(trimmed)) return true;
  if (/^(true|false|yes|no|on|off|null|~)$/i.test(trimmed)) return false;
  if (/^-?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(trimmed)) return false;
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) return false;
  return true;
}

function parseFrontmatter(content) {
  const lines = content.split(/\r?\n/);
  if (lines[0] !== '---') {
    return { error: 'missing opening --- frontmatter delimiter' };
  }
  let endIdx = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i] === '---') {
      endIdx = i;
      break;
    }
  }
  if (endIdx === -1) {
    return { error: 'missing closing --- frontmatter delimiter' };
  }

  const fmLines = lines.slice(1, endIdx);
  const bodyLines = lines.slice(endIdx + 1);
  const data = {};
  const multilineKeys = new Set();

  let i = 0;
  while (i < fmLines.length) {
    const line = fmLines[i];
    if (line.trim() === '' || line.trim().startsWith('#')) {
      i++;
      continue;
    }
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) {
      return { error: `invalid frontmatter line: ${line}` };
    }
    const key = match[1];
    const rawVal = match[2].trim();

    if (rawVal === '|' || rawVal === '>' || rawVal === '|-' || rawVal === '>-') {
      multilineKeys.add(key);
      const block = [];
      i++;
      while (i < fmLines.length && (/^\s+/.test(fmLines[i]) || fmLines[i].trim() === '')) {
        block.push(fmLines[i].replace(/^\s{2}/, ''));
        i++;
      }
      data[key] = block.join('\n').trim();
      continue;
    }

    if (rawVal === '') {
      // Nested map, list, or empty scalar
      const nested = [];
      i++;
      while (i < fmLines.length && (/^\s+/.test(fmLines[i]) || fmLines[i].trim() === '')) {
        if (fmLines[i].trim() !== '' && !fmLines[i].trim().startsWith('#')) {
          nested.push(fmLines[i]);
        }
        i++;
      }
      if (nested.length === 0) {
        data[key] = '';
      } else if (nested[0].trim().startsWith('- ')) {
        data[key] = nested.map((l) => unquote(l.trim().slice(2).trim()));
      } else {
        const map = {};
        for (const nl of nested) {
          const m = nl.match(/^\s+([A-Za-z0-9_.-]+):\s*(.*)$/);
          if (!m) {
            map['__invalid__'] = false;
            continue;
          }
          const mk = m[1];
          const mv = m[2].trim();
          map[mk] = isYamlStringScalar(mv) ? unquote(mv) : null;
        }
        data[key] = map;
      }
      continue;
    }

    // Quoted or unquoted scalar, possibly spanning indented continuation lines
    let combined = rawVal;
    i++;
    if (!isQuoted(rawVal)) {
      while (i < fmLines.length && /^\s+\S/.test(fmLines[i])) {
        multilineKeys.add(key);
        combined += '\n' + fmLines[i].trim();
        i++;
      }
    }
    // YAML reads an unquoted ": " or " #" as a mapping or a comment: strict loaders then drop the skill.
    if (!isQuoted(rawVal) && /:(\s|$)|\s#/.test(combined)) {
      return { error: `unquoted value for "${key}" contains ": " or " #": wrap it in double quotes` };
    }
    const val = unquote(combined);
    if (val.includes('\n')) multilineKeys.add(key);
    data[key] = val;
  }

  return { data, multilineKeys, bodyLines };
}

function extractMarkdownLinks(content) {
  const links = [];
  const lines = content.split(/\r?\n/);
  let inFence = false;
  let fenceChar = '';

  for (let idx = 0; idx < lines.length; idx++) {
    let line = lines[idx];
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const ch = fenceMatch[1][0];
      if (!inFence) {
        inFence = true;
        fenceChar = ch;
      } else if (ch === fenceChar) {
        inFence = false;
        fenceChar = '';
      }
      continue;
    }
    if (inFence) continue;

    // Strip inline code spans before scanning for markdown links
    // A code span opens and closes with a run of the same number of backticks (CommonMark).
    line = line.replace(/(`+)(.*?[^`])\1(?!`)/g, '');
    const re = /\[[^\]]*\]\(([^)]+)\)/g;
    let m;
    while ((m = re.exec(line)) !== null) {
      let target = m[1].trim();
      if (target.startsWith('<') && target.endsWith('>')) {
        target = target.slice(1, -1).trim();
      } else {
        target = target.split(/\s+/)[0];
      }
      links.push({ line: idx + 1, target });
    }
  }
  return links;
}

function checkLinks(mdPath, skillDir, isReference, findings) {
  const content = fs.readFileSync(mdPath, 'utf8');
  const relFromSkill = path.relative(skillDir, mdPath);
  const links = extractMarkdownLinks(content);

  for (const { line, target } of links) {
    if (!target || target.startsWith('#')) continue;
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(target)) continue;

    const cleanTarget = target.split('#')[0].split('?')[0];
    if (!cleanTarget) continue;

    if (path.isAbsolute(cleanTarget)) {
      findings.push(`${relFromSkill}:${line}: absolute link not allowed (${target})`);
      continue;
    }

    const resolved = path.resolve(path.dirname(mdPath), cleanTarget);
    const relResolved = path.relative(skillDir, resolved);
    if (relResolved.startsWith('..') || path.isAbsolute(relResolved)) {
      findings.push(`${relFromSkill}:${line}: link leaves skill folder (${target})`);
      continue;
    }

    if (!fs.existsSync(resolved)) {
      findings.push(`${relFromSkill}:${line}: relative link does not resolve (${target})`);
    }

    if (isReference && /\.md$/i.test(cleanTarget)) {
      findings.push(`${relFromSkill}:${line}: reference file links to another .md file (${target})`);
    }
  }
}

export function validateRepo(rootDir) {
  const findings = [];

  // 1. Check VERSION against manifests
  const versionPath = path.join(rootDir, 'VERSION');
  if (!fs.existsSync(versionPath)) {
    findings.push('VERSION: missing VERSION file');
  } else {
    const expectedVersion = fs.readFileSync(versionPath, 'utf8').trim();
    const manifestChecks = [
      { file: '.claude-plugin/plugin.json', required: true },
      { file: 'gemini-extension.json', required: true },
      { file: '.claude-plugin/marketplace.json', required: false },
    ];
    for (const { file, required } of manifestChecks) {
      const fullPath = path.join(rootDir, file);
      if (!fs.existsSync(fullPath)) continue;
      let parsed;
      try {
        parsed = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
      } catch (err) {
        findings.push(`${file}: invalid JSON (${err.message})`);
        continue;
      }
      if (parsed.version !== undefined) {
        if (parsed.version !== expectedVersion) {
          findings.push(`${file}: version "${parsed.version}" !== VERSION "${expectedVersion}"`);
        }
      } else if (required) {
        findings.push(`${file}: missing version field (expected "${expectedVersion}")`);
      }
      if (parsed.metadata?.version !== undefined && parsed.metadata.version !== expectedVersion) {
        findings.push(`${file}: metadata.version "${parsed.metadata.version}" !== VERSION "${expectedVersion}"`);
      }
      if (Array.isArray(parsed.plugins)) {
        for (const p of parsed.plugins) {
          if (p.version !== undefined && p.version !== expectedVersion) {
            findings.push(`${file}: plugin "${p.name}" version "${p.version}" !== VERSION "${expectedVersion}"`);
          }
        }
      }
    }
  }

  // 2. Check skills/*/SKILL.md
  const skillsDir = path.join(rootDir, 'skills');
  if (!fs.existsSync(skillsDir)) {
    return findings;
  }

  const entries = fs.readdirSync(skillsDir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  );

  for (const entry of entries) {
    if (!entry.isDirectory() && !entry.isSymbolicLink()) continue;
    const folderName = entry.name;
    const skillDir = path.join(skillsDir, folderName);
    const skillMdPath = path.join(skillDir, 'SKILL.md');
    const relSkillMd = path.join('skills', folderName, 'SKILL.md');

    if (!fs.existsSync(skillMdPath)) {
      findings.push(`${relSkillMd}: missing SKILL.md`);
      continue;
    }

    const content = fs.readFileSync(skillMdPath, 'utf8');
    const parsed = parseFrontmatter(content);
    if (parsed.error) {
      findings.push(`${relSkillMd}: ${parsed.error}`);
      continue;
    }

    const { data, multilineKeys, bodyLines } = parsed;

    for (const key of Object.keys(data)) {
      if (!ALLOWED_KEYS.has(key)) {
        findings.push(`${relSkillMd}: disallowed frontmatter key "${key}"`);
      }
    }

    // Validate name
    if (typeof data.name !== 'string' || data.name === '') {
      findings.push(`${relSkillMd}: missing or empty "name"`);
    } else {
      if (!NAME_RE.test(data.name)) {
        findings.push(`${relSkillMd}: name "${data.name}" must match ^[a-z0-9]+(-[a-z0-9]+)*$`);
      }
      if (data.name.length > 64) {
        findings.push(`${relSkillMd}: name exceeds 64 characters (${data.name.length})`);
      }
      if (data.name !== folderName) {
        findings.push(`${relSkillMd}: name "${data.name}" does not match folder "${folderName}"`);
      }
      const lowerName = data.name.toLowerCase();
      if (lowerName.includes('anthropic') || lowerName.includes('claude')) {
        findings.push(`${relSkillMd}: name "${data.name}" must not contain "anthropic" or "claude"`);
      }
    }

    // Validate description
    if (typeof data.description !== 'string' || data.description.trim() === '') {
      findings.push(`${relSkillMd}: missing or empty "description"`);
    } else {
      if (multilineKeys.has('description') || data.description.includes('\n')) {
        findings.push(`${relSkillMd}: description must be a single line`);
      }
      if (data.description.length > 1024) {
        findings.push(
          `${relSkillMd}: description exceeds 1024 characters (${data.description.length})`,
        );
      }
      if (data.description.includes('<') || data.description.includes('>')) {
        findings.push(`${relSkillMd}: description must not contain < or >`);
      }
    }

    // Validate metadata
    if (data.metadata !== undefined) {
      if (typeof data.metadata !== 'object' || data.metadata === null || Array.isArray(data.metadata)) {
        findings.push(`${relSkillMd}: metadata must be a string-to-string mapping`);
      } else {
        for (const [mk, mv] of Object.entries(data.metadata)) {
          if (typeof mv !== 'string') {
            findings.push(`${relSkillMd}: metadata.${mk} value must be a string`);
          }
        }
      }
    }

    // Validate body line count
    if (bodyLines.length > 500) {
      findings.push(`${relSkillMd}: body exceeds 500 lines (${bodyLines.length})`);
    }

    // Validate links in SKILL.md
    const skillFindings = [];
    checkLinks(skillMdPath, skillDir, false, skillFindings);

    // Validate links in references/*.md
    const refsDir = path.join(skillDir, 'references');
    if (fs.existsSync(refsDir) && fs.statSync(refsDir).isDirectory()) {
      for (const refFile of fs.readdirSync(refsDir).sort()) {
        if (refFile.endsWith('.md')) {
          checkLinks(path.join(refsDir, refFile), skillDir, true, skillFindings);
        }
      }
    }

    for (const f of skillFindings) {
      findings.push(`skills/${folderName}/${f}`);
    }

    // Every shipped file is copied by every installer: a stray eval page once landed in scripts/.
    for (const rel of fs.readdirSync(skillDir, { recursive: true }).map(String).sort()) {
      if (/[<>:"\\|?*]/.test(rel)) findings.push(`skills/${folderName}/${rel}: path holds a character Windows rejects`);
      const top = rel.split(path.sep)[0];
      const full = path.join(skillDir, rel);
      if (top === 'scripts' && rel !== 'scripts' && fs.statSync(full).isFile() && !/\.(mjs|sh)$/.test(rel)) {
        findings.push(`skills/${folderName}/${rel}: scripts/ holds only .mjs or .sh files`);
      }
    }
  }

  return findings;
}

function runSelfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'validate-skills-test-'));
  try {
    const setupBase = (dir) => {
      fs.mkdirSync(path.join(dir, '.claude-plugin'), { recursive: true });
      fs.writeFileSync(path.join(dir, 'VERSION'), '0.1.0\n');
      fs.writeFileSync(
        path.join(dir, '.claude-plugin', 'plugin.json'),
        JSON.stringify({ name: 'asap', version: '0.1.0' }),
      );
      fs.writeFileSync(
        path.join(dir, 'gemini-extension.json'),
        JSON.stringify({ name: 'asap-harness', version: '0.1.0' }),
      );
    };

    // Case 1: valid skill
    const goodDir = path.join(tmp, 'good');
    setupBase(goodDir);
    fs.mkdirSync(path.join(goodDir, 'skills', 'demo-skill', 'references'), { recursive: true });
    fs.writeFileSync(
      path.join(goodDir, 'skills', 'demo-skill', 'references', 'guide.md'),
      '# Guide\n\nNo md links here.\n',
    );
    fs.writeFileSync(
      path.join(goodDir, 'skills', 'demo-skill', 'SKILL.md'),
      [
        '---',
        'name: demo-skill',
        'description: Processes demo files. Use when testing demo.',
        'license: MIT',
        'metadata:',
        '  version: "1.0"',
        '---',
        '',
        'See [guide](references/guide.md).',
      ].join('\n'),
    );
    assert.deepEqual(validateRepo(goodDir), []);

    // Case 1b: an unquoted ": " in a value is a YAML error that drops the skill
    const skillMd = path.join(goodDir, 'skills', 'demo-skill', 'SKILL.md');
    const goodText = fs.readFileSync(skillMd, 'utf8');
    fs.writeFileSync(skillMd, goodText.replace('Processes demo files.', 'Processes demo files: all of them.'));
    assert.ok(validateRepo(goodDir).some((f) => f.includes('wrap it in double quotes')));
    fs.writeFileSync(skillMd, goodText);

    // Case 2: bad frontmatter, name, description, metadata, body length, links
    const badDir = path.join(tmp, 'bad');
    setupBase(badDir);
    fs.writeFileSync(
      path.join(badDir, 'gemini-extension.json'),
      JSON.stringify({ name: 'asap-harness', version: '0.2.0' }),
    );
    fs.mkdirSync(path.join(badDir, 'skills', 'claude-bad', 'references'), { recursive: true });
    fs.writeFileSync(
      path.join(badDir, 'skills', 'claude-bad', 'references', 'a.md'),
      'See [b](b.md).\n',
    );
    fs.writeFileSync(
      path.join(badDir, 'skills', 'claude-bad', 'references', 'b.md'),
      'Target.\n',
    );
    const longBody = Array.from({ length: 502 }, (_, i) => `Line ${i + 1}`).join('\n');
    fs.writeFileSync(
      path.join(badDir, 'skills', 'claude-bad', 'SKILL.md'),
      [
        '---',
        'name: claude-bad',
        'description: >',
        '  Multi-line with <tag>',
        'argument-hint: foo',
        'metadata:',
        '  count: 42',
        '---',
        '[missing](references/missing.md)',
        '[escape](../outside.md)',
        longBody,
      ].join('\n'),
    );
    const badFindings = validateRepo(badDir);
    const joined = badFindings.join('\n');
    assert.match(joined, /gemini-extension\.json: version "0\.2\.0" !== VERSION "0\.1\.0"/);
    assert.match(joined, /disallowed frontmatter key "argument-hint"/);
    assert.match(joined, /must not contain "anthropic" or "claude"/);
    assert.match(joined, /description must be a single line/);
    assert.match(joined, /description must not contain < or >/);
    assert.match(joined, /metadata\.count value must be a string/);
    assert.match(joined, /body exceeds 500 lines/);
    assert.match(joined, /relative link does not resolve/);
    assert.match(joined, /link leaves skill folder/);
    assert.match(joined, /reference file links to another \.md file/);

    console.log('validate-skills.mjs --self-test: PASS');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

const args = process.argv.slice(2);
if (args.includes('--self-test')) {
  runSelfTest();
} else {
  const rootDir = process.cwd();
  const findings = validateRepo(rootDir);
  for (const f of findings) {
    console.log(f);
  }
  if (findings.length > 0) {
    process.exit(1);
  }
}
