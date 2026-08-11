---
name: write-tests
description: Harden a dev-lifecycle feature's test coverage after implementation. Use to add edge-case, error-path, and integration tests beyond the TDD unit tests, driven by the design's invariants. Focuses on the gaps that matter.
---

# Write tests

Strengthen coverage for an implemented feature. Use the `requirements.md` success
criteria and `design.md` invariants as the checklist.

## Focus on the gaps that matter

- **Boundaries:** empty, single, max, off-by-one.
- **Error paths:** invalid input at trust boundaries, failures that must not lose
  data.
- **Invariants:** one test per invariant named in the design.
- **Integration:** the key end-to-end flow from the design, wired together.

## Rules

- Each test must fail if the behavior it names breaks — verify by breaking it once
  if unsure.
- Don't chase coverage percentage; cover the risks. Skip trivial getters.
- Keep tests fast and independent; no shared mutable state between them.

When the risks are covered and green, point the user at review (the orchestrator
dispatches the `code-reviewer` agent).
