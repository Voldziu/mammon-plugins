# mammon-plugins

Personal agents & skills, composed into plugins for Claude Code and GitHub Copilot.

## Layout

- `agents/` — source agents (`<name>.agent.md`)
- `skills/` — source skills (`<name>/SKILL.md`)
- `plugins/` — plugin definitions (`<name>/plugin.json`); materialized content is committed here by CI
- `scripts/` — `materialize_plugins.js` (node), `scaffold.py` (uv)
- `docs/` — handbook (architecture, conventions, ADRs, changelog)

## Add a skill or agent

    uv run scripts/scaffold.py skill my-skill
    uv run scripts/scaffold.py agent my-agent

Then reference it from a plugin in `plugins/<name>/plugin.json`. CI materializes on push.

## Materialize locally

    node scripts/materialize_plugins.js

See `docs/` for details.
