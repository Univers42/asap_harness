# Contributing to asap_harness

This guide covers how to add or update a skill and how to re-verify facts when `osionos`
changes. Read [ARCHITECTURE.md](ARCHITECTURE.md) before making changes.

## Skill checklist

Every skill under `skills/<name>/` must satisfy all of the following before opening a pull
request:

1. **Spec frontmatter only.** `skills/<name>/SKILL.md` starts with YAML frontmatter containing
   only `name`, `description`, `license`, `compatibility`, `metadata`, or `allowed-tools`.
   `name` matches the folder (`^[a-z0-9]+(-[a-z0-9]+)*$`, max 64 chars) and never contains
   `anthropic` or `claude`. `metadata` values are strings.
2. **Trigger description.** One third-person sentence saying what the skill does, followed by
   `Use when ...` with the words a user would type (including "ASAP" and "osionos" where
   natural). Max 1,024 chars, single line, no `<` or `>`. Never list workflow steps.
3. **Gotchas first.** Put measured traps at the top of the body right after the 2-4 line overview,
   before procedures or tables. Keep `SKILL.md` under 300 lines (hard cap 500).
4. **References one level deep.** Link `references/*.md` directly from `SKILL.md` and state
   when to read each file. Keep each reference under 300 lines (add a table of contents if over
   100 lines). Never link from one reference file to another `.md` file.
5. **Sources footer.** End every reference file with `## Sources` listing `path:line` relative
   to the `osionos` repo root (or `apps/osionos-electron/...`) at the pinned commit in
   [SOURCES.md](SOURCES.md). Never write absolute local paths.
6. **Red/green eval.** Add or update task evals and trigger queries in `evals/` showing the
   skill improves on the no-skill baseline (see `evals/README.md`).
7. **Hygiene.** Run `bash tools/hygiene.sh` and confirm zero findings (no tokens, hostnames,
   IPs, emails, personal names, or local paths).
8. **Validate.** Run all checks locally and confirm they pass:

```bash
node tools/validate-skills.mjs
node tools/validate-skills.mjs --self-test
bash tools/hygiene.sh
bash tools/hygiene.sh --self-test
pipx run --spec skills-ref skills-ref validate skills/<name>
claude plugin validate .
```

## Re-verifying facts when osionos changes

When `osionos` updates the `.omd` codec, block catalog, database schema, or API:

1. Re-run the codec probes in `evals/codec/` against the new `osionos` commit.
2. Re-run `evals/codec/parity.mjs` to confirm `skills/asap-omd-authoring/scripts/omd-lint.mjs`
   still agrees with the real codec.
3. Update any changed skill rules, reference `path:line` citations, `metadata.verified-against`,
   and the pinned commit table in [SOURCES.md](SOURCES.md).
4. Re-run the affected evals in `evals/` and run `node tools/validate-skills.mjs`.
