---
name: gather-requirements
description: Turn a rough feature idea into a written requirements doc within the dev-lifecycle flow. Use at the start of a feature, before design or planning. Asks focused questions, then writes docs/lifecycle/<slug>/requirements.md.
---

# Gather requirements

Produce `docs/lifecycle/<slug>/requirements.md` for one feature.

## Process

1. Ask questions **one at a time** — never batch. Prefer concrete choices over
   open-ended prompts. Cover: the problem, who has it, what success looks like,
   hard constraints, and what is explicitly out of scope.
2. If facts are missing (existing behavior, external APIs, prior art), summon the
   `researcher` agent rather than guessing.
3. Stop asking once you can state the feature in a paragraph the user agrees with.

## Write `requirements.md`

```markdown
# <Feature> — requirements

## Problem
## Users / who has it
## Success criteria
## Constraints
## Out of scope
## Open questions
```

Leave `Open questions` empty only when nothing is unresolved. Confirm the doc
with the user, then point them at the design phase (`model-domain`).
