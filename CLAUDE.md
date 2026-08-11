# Repository guide

This repo composes personal agents/skills into Claude/Copilot plugins.

- Author sources in `agents/` and `skills/` (see `docs/conventions.md`).
- Define plugins in `plugins/<name>/plugin.json`.
- Run `node scripts/materialize_plugins.js` to assemble plugins.
- Architecture and decisions: `docs/architecture.md`, `docs/decisions/`.
