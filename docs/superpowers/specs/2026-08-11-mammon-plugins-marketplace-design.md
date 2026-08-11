# Mammon Plugins — personal agent/skill marketplace

**Date:** 2026-08-11
**Status:** Approved (design)

## Goal

A personal repository that stores my agents and skills once, lets me compose
them into plugins, and publishes those plugins as a marketplace consumable by
**both** Claude Code and GitHub Copilot.

## Requirements (from the request)

1. `uv` for Python scripts; a single `pyproject.toml` in the repo root.
2. Reuse awesome-copilot's `materialize_plugins.js` (adapted) to materialize
   plugins for Copilot. Must also produce Claude-consumable output.
3. A marketplace manifest so the repo is a plugin marketplace.
4. Author agents/skills in one place; define a plugin by listing which agents
   and skills it includes; materialization does the assembly.
5. Materialize via a GitHub workflow (not a pre-commit). Include `.gitattributes`.

## Architecture

```
mammon-plugins/
├── agents/                     # SOURCE OF TRUTH — <name>.agent.md (Copilot agent format + frontmatter)
├── skills/                     # SOURCE OF TRUTH — <name>/SKILL.md (+ scripts/ references/ assets/)
├── plugins/                    # PLUGIN DEFINITIONS — hand-authored plugin.json only (pre-materialize)
│   └── <plugin>/plugin.json    #   lists which agents + skills to include
├── scripts/
│   ├── materialize_plugins.js  # node; copies sources into each plugin dir and
│   │                           #   emits Copilot served plugin.json + Claude
│   │                           #   .claude-plugin/plugin.json + root marketplace.json
│   └── scaffold.py             # uv-run python; creates new agent/skill source dirs
├── docs/                       # handbook
│   ├── README.md               #   index
│   ├── architecture.md
│   ├── conventions.md
│   ├── CHANGELOG.md
│   └── decisions/              #   ADRs: NNNN-title.md + README index
├── .claude-plugin/
│   └── marketplace.json        # GENERATED — Claude marketplace listing every plugin
├── .github/workflows/materialize.yml
├── .gitattributes
├── pyproject.toml              # uv, single, root
├── package.json                # node (zero deps for materialize)
├── README.md · AGENTS.md · CLAUDE.md · LICENSE
```

### Source of truth

- **Agents:** `agents/<name>.agent.md`. Copilot agent format — frontmatter
  (`name`, `description`, `tools`) + system-prompt body.
- **Skills:** `skills/<name>/` with `SKILL.md` (frontmatter `name` +
  `description`, body = instructions) and optional `scripts/`, `references/`,
  `assets/`. Progressive disclosure: keep `SKILL.md` short, push detail into
  `references/`.

### Plugin definition

`plugins/<plugin>/plugin.json` (hand-authored). Composition lives under a
repo namespace, mirroring awesome-copilot:

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  "name": "my-plugin",
  "description": "...",
  "version": "1.0.0",
  "author": { "name": "Mikolaj Machalski" },
  "repository": "https://github.com/<me>/mammon-plugins",
  "license": "MIT",
  "keywords": [],
  "extensions": {
    "com.mammon.plugins": {
      "agents": ["./agents/foo.md"],
      "skills": ["./skills/bar/"]
    }
  }
}
```

The `com.mammon.plugins` namespace is our own composition namespace (replaces
awesome-copilot's `com.github.awesome-copilot`). Paths are plugin-relative and
resolve back to `ROOT/agents/foo.agent.md` and `ROOT/skills/bar/`.

## Materialization (`scripts/materialize_plugins.js`)

Adapted from awesome-copilot's `materialize-plugins.mjs`. Per plugin:

1. Read `plugins/<plugin>/plugin.json`.
2. Resolve each composition entry to its root source
   (`./agents/foo.md` → `agents/foo.agent.md`; `./skills/bar/` → `skills/bar/`).
3. Copy the source into the plugin dir (`plugins/<plugin>/agents/foo.md`,
   `plugins/<plugin>/skills/bar/`).
4. Write the **Copilot served** `plugin.json` (spec fields only; strips the
   composition namespace so Copilot uses directory discovery).
5. Write the **Claude** `plugins/<plugin>/.claude-plugin/plugin.json` — lists
   the materialized skill/agent paths so Claude reads them in place.
6. After all plugins: write root `.claude-plugin/marketplace.json` indexing
   every plugin (name, source dir, description, keywords).

Result: each materialized `plugins/<plugin>/` is self-contained and consumed
by **both** ecosystems (decision: shared materialized dirs).

### Adaptations from the original script

- Namespace constant → `com.mammon.plugins`.
- Add Claude `.claude-plugin/plugin.json` emission per plugin.
- Add root `marketplace.json` generation (fold in behavior of
  awesome-copilot's separate `generate-marketplace.mjs`).

## Scaffolder (`skills/scaffold-plugin-part/`)

A skill that triggers on "create a new skill/agent". Wraps `scripts/scaffold.py`
(run via `uv run`):

- `scaffold.py skill <name>` → `skills/<name>/SKILL.md` (filled frontmatter
  stub) + empty `scripts/`, `references/`, `assets/`.
- `scaffold.py agent <name>` → `agents/<name>.agent.md` stub.
- **Never** edits any `plugin.json` (explicit decision). Prints a reminder
  showing how to add the new part to a plugin manually.
- Refuses to overwrite an existing dir/file.
- Has one runnable self-check (assert-based `__main__` or `test_*.py`).

## Handbook (`docs/`)

- `README.md` — index / how to navigate.
- `architecture.md` — this design, kept current.
- `conventions.md` — naming, frontmatter rules, skill layout, plugin authoring.
- `CHANGELOG.md` — Keep-a-Changelog style, updated per notable change.
- `decisions/` — ADRs (`NNNN-title.md`) + `README.md` index. Seed with
  `0001-record-architecture-decisions.md` and one ADR per locked decision below.

## Workflow & generated-file hygiene

- `.github/workflows/materialize.yml`:
  - Trigger: `push` to `main` with `paths:` limited to `agents/**`,
    `skills/**`, `plugins/**/plugin.json`, `scripts/materialize_plugins.js`.
  - Steps: checkout → setup-node → `node scripts/materialize_plugins.js` →
    commit result with `[skip ci]` in the message (bot commit back to main).
  - Loop prevention: `paths` filter excludes materialized subtrees; `[skip ci]`
    on the bot commit.
- `.gitattributes`:
  - `* text=auto eol=lf`
  - Mark materialized plugin subtrees `linguist-generated` so they don't skew
    language stats or clutter diffs.

## Locked decisions

1. Claude + Copilot both consume the **same materialized plugin dirs**.
2. `docs/` is a **full handbook** (architecture + conventions + ADRs + changelog).
3. Scaffolder creates **skills and agents**, never touches `plugin.json`.
4. Materialized output is **committed back to main via a bot commit**
   (guarded by `paths` filter + `[skip ci]`).

## Out of scope (YAGNI, add when needed)

- Validation/lint scripts for skills/agents — add when authoring errors bite.
- Website / marketplace UI — awesome-copilot has one; not needed personally.
- External-plugin intake, contributor tooling, tests harness beyond the
  scaffolder self-check.
