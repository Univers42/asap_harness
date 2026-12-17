// Node 18+. Read the bundled index beside this script and update one AGENTS.md.
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const source = new URL('../assets/agents-index.md', import.meta.url)
const begin = '<!-- asap-harness:begin -->'
const end = '<!-- asap-harness:end -->'

function readText(file) {
  if (!statSync(file).isFile()) throw new Error('Expected a regular file')
  return readFileSync(file, 'utf8')
}

function install(file, index, check) {
  if (!index.trim() || index.includes(begin) || index.includes(end)) {
    throw new Error('Expected a nonempty index without harness markers')
  }

  let old
  try {
    old = readText(file)
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }

  const text = old ?? ''
  const eol = text.match(/\r?\n/)?.[0] ?? '\n'
  const body = index.replace(/\r?\n/g, eol)
  const block = begin + eol + body + (body.endsWith(eol) ? '' : eol) + end
  const start = text.indexOf(begin)
  const stop = text.indexOf(end)
  let next, action
  if (start === -1 && stop === -1) {
    const separator = !text || text.endsWith('\n') ? '' : eol
    next = text + separator + block + eol
    action = old === undefined ? 'created file' : 'appended block'
  } else {
    if (start < 0 || stop < start || text.lastIndexOf(begin) !== start ||
        text.lastIndexOf(end) !== stop) {
      if (check) return 'invalid markers'
      throw new Error('Ambiguous ASAP markers, file unchanged')
    }
    next = text.slice(0, start) + block + text.slice(stop + end.length)
    action = 'replaced block'
  }

  if (next === text) return 'up to date'
  if (check) return start < 0 ? 'missing block' : 'outdated block'
  writeFileSync(file, next, { flag: old === undefined ? 'wx' : 'w' })
  return action
}

function selfTest() {
  const dir = mkdtempSync(join(tmpdir(), 'asap-index-'))
  try {
    const file = join(dir, 'AGENTS.md')
    assert.equal(install(file, 'one', true), 'missing block')
    assert.equal(install(file, 'one', false), 'created file')
    const first = begin + '\none\n' + end + '\n'
    assert.equal(readText(file), first)
    writeFileSync(file, 'before\n' + first + 'after')
    assert.equal(install(file, 'two\n', true), 'outdated block')
    assert.equal(readText(file), 'before\n' + first + 'after')
    assert.equal(install(file, 'two\n', false), 'replaced block')
    assert.equal(install(file, 'two\n', true), 'up to date')
    assert.equal(install(file, 'two\n', false), 'up to date')
    assert.equal(readText(file), 'before\n' + first.replace('one', 'two') + 'after')
    writeFileSync(file, 'one\r\ntwo')
    assert.equal(install(file, 'one', false), 'appended block')
    assert.equal(readText(file), 'one\r\ntwo\r\n' + first.replaceAll('\n', '\r\n'))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
  return 'self-test passed'
}

function run(args) {
  if (args.length === 1 && args[0] === '--self-test') return selfTest()
  let file, check = false
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--check' && !check) check = true
    else if (args[i] === '--file' && !file && args[i + 1] && !args[i + 1].startsWith('--')) {
      file = args[++i]
    } else {
      throw new Error('Use [--file path] [--check] or --self-test')
    }
  }

  let index
  try {
    index = readText(source)
  } catch (error) {
    throw new Error('Cannot read assets/agents-index.md (' + (error.code ?? 'invalid') + ')')
  }
  const result = install(file ?? './AGENTS.md', index, check)
  if (check && result !== 'up to date') process.exitCode = 1
  return result
}

try {
  console.log('ASAP index — ' + run(process.argv.slice(2)))
} catch (error) {
  console.error('ASAP index — ' + (error.code ?? error.message.split('\n')[0]))
  process.exitCode = 2
}
