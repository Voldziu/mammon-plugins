---
name: plan-work
description: Turn a design into an ordered, bite-sized, testable implementation plan within the dev-lifecycle flow. Use after design, before implementing. Writes docs/lifecycle/<slug>/plan.md with concrete tasks and file paths.
---

# Plan the work

Produce `docs/lifecycle/<slug>/plan.md`. Requires `design.md`.

## Process

1. Break the work into **bite-sized tasks** — each is one independently testable
   deliverable, small enough to finish and review on its own.
2. For each task, name the exact **files** to create/modify and the **test** that
   proves it works.
3. Order tasks so each builds only on earlier ones. Note dependencies.
4. Prefer the smallest change that fully solves the task; call out anything cut.

## Write `plan.md`

```markdown
# <Feature> — plan

## Task 1: <name>
- Files: <paths>
- Test: <what proves it>
- Steps: write failing test → implement → pass → commit

## Task 2: ...
```

Keep steps concrete enough to execute without re-reading the design. Confirm with
the user, then point them at implementation (`implement-tdd`).
