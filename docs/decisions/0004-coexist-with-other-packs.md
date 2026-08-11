# 0004. Coexist with other agent/skill packs without referencing them

Date: 2026-08-11

## Status
Accepted

## Context
Users install this marketplace alongside other packs (general-purpose agent/skill
collections that cover overlapping topics: planning, TDD, domain modeling, code
review, research). Our plugins must not hard-conflict with those, and must not
name or depend on them.

## Decision
1. **Unique names.** No skill or agent in this repo may share a `name` with a
   component in a commonly installed pack. Names stay distinctive
   (`model-domain`, `implement-tdd`, `plan-work`, `code-reviewer`, `researcher`)
   rather than generic (`domain-modeling`, `tdd`, `code-review`, `research`).
2. **Scoped descriptions.** Phase-skill descriptions anchor to this plugin's own
   flow and artifacts (`docs/lifecycle/<slug>/…`, "within the dev-lifecycle
   flow") so the runtime prefers them inside the orchestrated flow and generic
   same-topic skills for ad-hoc requests — reducing trigger competition.
3. **Self-contained behavior.** Skills carry their own procedure and never
   reference, require, or invoke another pack. Where another pack governs style
   or workflow (e.g. a laziness/minimalism mode, a worktree helper), our skills
   are written to be compatible with it — minimal diffs, TDD, isolated
   workspaces — but implement the behavior themselves rather than deferring.

## Consequences
No hard collisions; clean coexistence with no outbound coupling. Cost: we
occasionally reimplement a small behavior (e.g. worktree setup in the
orchestrator) that another installed pack could also provide. Accepted for
portability and independence.
