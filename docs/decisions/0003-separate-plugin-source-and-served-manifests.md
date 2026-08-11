# 0003. Separate plugin source and served manifests

Date: 2026-08-11

## Status
Accepted (refines 0002)

## Context
Materialization was writing the served Copilot `plugin.json` back over the same
`plugin.json` that held the hand-authored composition (`extensions["com.mammon.plugins"]`).
Because we commit materialized output to `main` (ADR 0002), the committed source
lost its composition block after the first run, and re-running emptied the Claude
skills list — non-idempotent and unrecoverable from git. awesome-copilot avoids
this only because it serves onto a separate branch.

## Decision
The hand-authored source of truth is `plugins/<name>/plugin.source.json`.
Materialization reads it and writes the served `plugins/<name>/plugin.json`
(spec fields, composition stripped) to a distinct path. `plugin.source.json` is
never written by the tool. The served `plugin.json` is marked
`linguist-generated`. CI triggers on `plugins/**/plugin.source.json`.

## Consequences
Materialization is idempotent; the composition source always survives in git.
Cost: one extra file per plugin (`plugin.source.json` alongside the generated
`plugin.json`).
