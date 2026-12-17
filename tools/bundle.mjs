#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const skillsDir = path.join(rootDir, 'skills');
const distDir = path.join(rootDir, 'dist');

fs.mkdirSync(distDir, { recursive: true });

if (!fs.existsSync(skillsDir)) {
  console.log('No skills/ directory found; nothing to bundle.');
  process.exit(0);
}

const skillNames = fs
  .readdirSync(skillsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() || d.isSymbolicLink())
  .map((d) => d.name)
  .sort();

const allSections = ['# asap_harness', ''];

for (const name of skillNames) {
  const skillDir = path.join(skillsDir, name);
  const skillMdPath = path.join(skillDir, 'SKILL.md');
  if (!fs.existsSync(skillMdPath)) continue;

  const parts = [fs.readFileSync(skillMdPath, 'utf8').trimEnd()];
  const refsDir = path.join(skillDir, 'references');
  if (fs.existsSync(refsDir) && fs.statSync(refsDir).isDirectory()) {
    const refFiles = fs
      .readdirSync(refsDir)
      .filter((f) => f.endsWith('.md'))
      .sort();
    for (const refFile of refFiles) {
      const refContent = fs.readFileSync(path.join(refsDir, refFile), 'utf8').trimEnd();
      parts.push('', `## Reference: ${refFile}`, '', refContent);
    }
  }

  const skillBundle = parts.join('\n') + '\n';
  fs.writeFileSync(path.join(distDir, `${name}.md`), skillBundle, 'utf8');
  allSections.push(`---`, '', `# Skill: ${name}`, '', skillBundle);
}

fs.writeFileSync(path.join(distDir, 'asap-harness.md'), allSections.join('\n'), 'utf8');
console.log(`Bundled ${skillNames.length} skill(s) into dist/`);
