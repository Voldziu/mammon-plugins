---
name: model-domain
description: Turn requirements into a domain model and chosen approach within the dev-lifecycle flow. Use after requirements, before planning. Writes docs/lifecycle/<slug>/design.md capturing entities, invariants, flows, and the selected approach.
---

# Model the domain

Produce `docs/lifecycle/<slug>/design.md`. Requires `requirements.md`.

## Process

1. Name the core **entities** and the **invariants** each must always satisfy.
2. Trace the key **flows** end to end — what happens, in what order, with what
   data. Note where each invariant is enforced.
3. Propose **2–3 approaches** with trade-offs; recommend one and say why.
4. Use the `researcher` agent for any unknown (library behavior, constraints)
   rather than assuming.

## Write `design.md`

```markdown
# <Feature> — design

## Entities & invariants
## Key flows
## Approaches considered
## Chosen approach (and why)
## Risks / open questions
```

Confirm with the user, then point them at planning (`plan-work`).
