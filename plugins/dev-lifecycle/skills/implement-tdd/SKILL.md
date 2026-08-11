---
name: implement-tdd
description: Implement a dev-lifecycle plan task-by-task using test-driven development. Use when a docs/lifecycle/<slug>/plan.md exists and it's time to write code. Red-green-commit per task.
---

# Implement (TDD)

Work `docs/lifecycle/<slug>/plan.md` one task at a time.

## Loop, per task

1. **Red** — write the smallest failing test for the task's behavior. Run it;
   confirm it fails for the expected reason.
2. **Green** — write the minimum code to pass. Run the test; confirm it passes.
3. **Refactor** — only if it clarifies; keep tests green.
4. **Commit** — one focused commit per task.

## Rules

- One task at a time; don't start the next until the current is green and
  committed.
- Test behavior, not implementation details. A test that asserts nothing is worse
  than none.
- If a task turns out bigger than one red-green cycle, split it and update
  `plan.md`.

When all tasks are green, point the user at testing (`write-tests`) to harden
coverage, then review.
