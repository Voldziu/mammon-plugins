---
name: scaffold-plugin-part
description: Scaffold a new agent or skill source directory in this repo. Use when asked to create a new skill or agent here. Does not modify any plugin manifest.
---

# Scaffold plugin part

To create a new skill:

    uv run scripts/scaffold.py skill <name>

To create a new agent:

    uv run scripts/scaffold.py agent <name>

Rules:
- Names are kebab-case.
- The script refuses to overwrite an existing path.
- It never edits any plugin manifest. After scaffolding, tell the user to add
  the new part to a plugin manually in `plugins/<name>/plugin.source.json` under
  `extensions["com.mammon.plugins"].agents` or `.skills`.

After running, fill in the `TODO` frontmatter/body in the generated files, then
follow `docs/conventions.md`.
