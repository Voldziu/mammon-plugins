# Conventions

## Agents (`agents/<name>.agent.md`)
- Kebab-case filename ending `.agent.md`.
- Frontmatter: `name`, `description`, `tools` (optional).
- Body: the system prompt.

## Skills (`skills/<name>/`)
- `SKILL.md` required. Frontmatter `name` + `description`.
  The `description` states WHAT the skill does and WHEN to use it — it is the trigger.
- Optional: `scripts/` (executables), `references/` (load-on-demand docs), `assets/` (templates).
- Keep `SKILL.md` short; push detail into `references/`.

## Plugins (`plugins/<name>/plugin.source.json`)
- Hand-author only `plugin.source.json`. The served `plugin.json`, the
  `.claude-plugin/plugin.json`, and all copied agent/skill content are
  CI-generated — never edit them by hand.
- Composition under `extensions["com.mammon.plugins"]` with `agents` and `skills` arrays.
- Paths are plugin-relative: `./agents/foo.md`, `./skills/bar/`.

## Changing things
- Add an ADR under `docs/decisions/` for any architectural decision.
- Add a `CHANGELOG.md` entry for anything notable.

## Coexistence with other installed packs (ADR 0004)
- Never reuse a `name` that a common external pack uses; keep names distinctive.
- Scope skill descriptions to their own plugin flow/artifacts to avoid trigger
  competition.
- Skills are self-contained: they never reference, require, or invoke another
  pack, but are written to be compatible with common workflow/style modes.
