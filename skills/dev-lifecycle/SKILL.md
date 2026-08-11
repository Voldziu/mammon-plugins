---
name: dev-lifecycle
description: Orchestrate a feature through requirements, design, planning, implementation, testing, and review. Use when starting a new feature, resuming one, or asking "what's next". Routes to the matching phase and dispatches the code-reviewer and researcher agents.
---

# Dev lifecycle

Drive a feature through six phases: **requirements → design → planning →
implementation → testing → review.** You are a router, not a doer — figure out
where the work is and hand off to the right phase.

## 1. Find the feature folder

Artifacts live per-feature under `docs/lifecycle/<YYYY-MM-DD-slug>/`. If the repo
already uses a different docs convention, adopt that base path instead.

- If the user names a feature and no folder exists, create
  `docs/lifecycle/<today>-<kebab-slug>/`.
- If one active folder exists, use it. If several, ask which.

## 2. Infer the current phase

Look at what exists in the feature folder and the repo, then route:

| State | Phase | Hand off to |
|-------|-------|-------------|
| no `requirements.md` | requirements | `gather-requirements` |
| `requirements.md`, no `design.md` | design | `model-domain` |
| `design.md`, no `plan.md` | planning | `plan-work` |
| `plan.md`, plan not yet implemented | implementation | `implement-tdd` |
| implemented, tests thin/missing | testing | `write-tests` |
| tests green | review | dispatch the `code-reviewer` agent |

Detect artifacts with a plain listing (e.g. `ls docs/lifecycle/<slug>/`).

## 3. Steerability

The user overrides inference. "Skip to planning" jumps straight to `plan-work`.
State the phase you think you're in and confirm before doing heavy work.

## 4. Agents

- During **requirements** and **design**, when facts must be gathered from code,
  docs, or the web, summon the `researcher` agent and fold its findings into the
  artifact.
- For **review**, dispatch the `code-reviewer` agent against the diff.

If subagents aren't available in the current environment, perform that work
inline yourself.

## 5. Between phases

After each phase, report what was produced and the next phase, then stop for the
user to proceed. Don't run the whole lifecycle unattended.
