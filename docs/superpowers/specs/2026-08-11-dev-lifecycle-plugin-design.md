# `dev-lifecycle` plugin — design

**Date:** 2026-08-11
**Branch:** `feat/plugin/dev-lifecycle`
**Status:** Approved (design)

## Goal

A thin, opinionated orchestration layer — authored and owned in this repo — that
walks a developer through a six-phase software lifecycle: requirements → design →
planning → implementation → testing → review. Self-contained (no dependency on or
reference to superpowers/mattpocock skills) and portable across Claude Code and
GitHub Copilot.

## Non-goals (YAGNI)

- No reimplementation of, or runtime dependency on, superpowers/mattpocock skills.
- No deploy/release/ops/maintenance phases.
- No bundled scripts, `references/`, or automated tests for the skills (they are
  prose procedures; the repo's materialize pipeline is already tested).
- No bespoke state file — progress is inferred from artifacts on disk.

## Decisions (from the grilling session)

1. **Form:** thin opinionated orchestrator + a few original skills. Not a
   from-scratch full SDLC suite, not a re-export bundle.
2. **Phases:** requirements → design → planning → implementation → testing → review.
3. **Orchestrator:** a skill (portable router/state-machine), not an agent.
4. **Agents only where isolation helps:** `code-reviewer` + `researcher`; the
   phases are skills.
5. **Self-contained:** phase skills carry their own minimal procedure and make
   **no** reference to external skills.
6. **Progress tracking:** artifact-driven — infer the current phase from which
   markdown docs exist; also directly steerable.
7. **Artifacts:** per-feature folder `docs/lifecycle/<YYYY-MM-DD-slug>/` in the
   consumer's repo; default base, but honor an existing convention if detected.
8. **Review:** no review skill; the orchestrator dispatches the `code-reviewer`
   agent.
9. **Names:** plugin & orchestrator `dev-lifecycle`; skills `gather-requirements`,
   `model-domain`, `plan-work`, `implement-tdd`, `write-tests`; agents
   `code-reviewer`, `researcher`.
10. **Packaging:** instruction-only skills; no scripts/references; no new tests.

## Components

New plugin `plugins/dev-lifecycle/` composing:

### Skills (`skills/<name>/SKILL.md`)

| Skill | Trigger intent | Emits |
|-------|----------------|-------|
| `dev-lifecycle` | "start/continue a feature", "what's next" | orchestration only |
| `gather-requirements` | "gather requirements for X" | `requirements.md` |
| `model-domain` | "model the domain / design X" | `design.md` |
| `plan-work` | "plan the implementation" | `plan.md` |
| `implement-tdd` | "implement the plan" | code + tests (no doc) |
| `write-tests` | "write/expand tests" | tests (no doc) |

### Agents (`agents/<name>.agent.md`)

| Agent | Tools | Used by |
|-------|-------|---------|
| `code-reviewer` | read-only (read/grep/glob) | orchestrator, review phase |
| `researcher` | search + read | requirements/design phases |

## Orchestrator behavior

`dev-lifecycle` is the entry point. When invoked it:

1. Determines the active feature folder under `docs/lifecycle/` (or asks for a
   slug and creates `docs/lifecycle/<YYYY-MM-DD-slug>/`). If the repo already has
   a different docs convention, it adapts to that base path.
2. Infers the current phase from artifacts present:
   - no `requirements.md` → **requirements** (hand off to `gather-requirements`)
   - `requirements.md`, no `design.md` → **design** (`model-domain`)
   - `design.md`, no `plan.md` → **planning** (`plan-work`)
   - `plan.md`, code not yet implemented → **implementation** (`implement-tdd`)
   - implementation done, tests thin → **testing** (`write-tests`)
   - tests green → **review** (dispatch `code-reviewer` agent)
3. Is directly steerable: the user can jump to any phase ("skip to planning").
4. Summons the `researcher` agent during requirements/design when facts must be
   gathered; dispatches `code-reviewer` for the review phase.

Portability: the orchestrator *instructs the assistant* to invoke agents; where
subagents aren't available it degrades to performing the work inline.

## Phase artifact contracts

- `requirements.md` — problem, users, success criteria, constraints, out-of-scope.
- `design.md` — domain model (entities, invariants, key flows), chosen approach.
- `plan.md` — ordered, bite-sized, testable tasks with file paths.
- implementation/testing produce code and tests; the orchestrator detects them by
  their presence rather than a doc.

## Build process

1. Author the 8 files (`skills/…/SKILL.md` ×6, `agents/….agent.md` ×2).
2. Create `plugins/dev-lifecycle/plugin.source.json` composing all 8 under
   `extensions["com.mammon.plugins"]`.
3. Run `node scripts/materialize_plugins.js`; verify the served `plugin.json`,
   `.claude-plugin/plugin.json`, and root `marketplace.json` update, and that a
   second run is idempotent.
4. Update `docs/CHANGELOG.md`; add an ADR if a durable decision warrants it.
5. Commit on `feat/plugin/dev-lifecycle`.
