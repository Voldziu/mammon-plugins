# Architecture

```
mammon-plugins/
├── agents/                     # SOURCE OF TRUTH — <name>.agent.md (Copilot agent format + frontmatter)
├── skills/                     # SOURCE OF TRUTH — <name>/SKILL.md (+ scripts/ references/ assets/)
├── plugins/                    # PLUGIN DEFINITIONS — hand-authored plugin.source.json only
│   └── <plugin>/plugin.source.json  # lists which agents + skills to include (source of truth)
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

`plugins/<plugin>/plugin.source.json` (hand-authored — the source of truth).
Materialization reads it and writes the served `plugin.json` beside it, so the
composition is never clobbered and regeneration is idempotent. Composition lives
under a repo namespace, mirroring awesome-copilot:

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

## Materialization

Adapted from awesome-copilot's `materialize-plugins.mjs`. Per plugin:

1. Read `plugins/<plugin>/plugin.source.json` (never the generated `plugin.json`).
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
- Read from `plugin.source.json` and write the served `plugin.json` to a
  distinct path, so materialization is idempotent and never overwrites the
  hand-authored composition (awesome-copilot serves onto a separate branch;
  we commit to main, so source and served must be different files).

## Workflow & generated-file hygiene

- `.github/workflows/materialize.yml`:
  - Trigger: `push` to `main` with `paths:` limited to `agents/**`,
    `skills/**`, `plugins/**/plugin.source.json`, `scripts/materialize_plugins.js`.
  - Steps: checkout → setup-node → `node scripts/materialize_plugins.js` →
    commit result with `[skip ci]` in the message (bot commit back to main).
  - Loop prevention: `paths` filter excludes materialized subtrees; `[skip ci]`
    on the bot commit.
- `.gitattributes`:
  - `* text=auto eol=lf`
  - Mark materialized plugin subtrees `linguist-generated` so they don't skew
    language stats or clutter diffs.
