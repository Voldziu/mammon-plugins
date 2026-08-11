# Changelog

All notable changes to this repo are documented here (Keep a Changelog style).

## [Unreleased]
### Added
- Initial repo scaffolding, handbook, materialization pipeline, scaffolder skill.
- `dev-lifecycle` plugin: orchestrator + 5 phase skills (gather-requirements,
  model-domain, plan-work, implement-tdd, write-tests) and 2 agents
  (code-reviewer, researcher).
- `dev-lifecycle` orchestrator now offers to create a git worktree at feature
  start and to remove it at finish.
- Coexistence policy (ADR 0004): distinctive names + flow-scoped descriptions so
  the plugins don't conflict with other installed agent/skill packs.
