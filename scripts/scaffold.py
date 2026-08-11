#!/usr/bin/env python3
"""Scaffold a new agent or skill source directory.

Never touches any plugin.json — plugin composition is a manual edit.
"""
import argparse
import sys
from pathlib import Path

SKILL_TEMPLATE = """---
name: {name}
description: TODO - what this skill does and WHEN to use it (this is the trigger).
---

# {name}

TODO - instructions. Keep this short; put detail in references/.
"""

AGENT_TEMPLATE = """---
name: {name}
description: TODO - what this agent is for.
tools: []
---

TODO - system prompt.
"""


def make_skill(root: Path, name: str) -> Path:
    base = Path(root) / "skills" / name
    if base.exists():
        raise FileExistsError(base)
    for sub in ("scripts", "references", "assets"):
        (base / sub).mkdir(parents=True)
    (base / "SKILL.md").write_text(SKILL_TEMPLATE.format(name=name))
    return base


def make_agent(root: Path, name: str) -> Path:
    f = Path(root) / "agents" / f"{name}.agent.md"
    if f.exists():
        raise FileExistsError(f)
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(AGENT_TEMPLATE.format(name=name))
    return f


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="Scaffold an agent or skill.")
    parser.add_argument("kind", choices=["skill", "agent"])
    parser.add_argument("name")
    args = parser.parse_args(argv)

    root = Path.cwd()
    try:
        if args.kind == "skill":
            path = make_skill(root, args.name)
        else:
            path = make_agent(root, args.name)
    except FileExistsError as e:
        print(f"Refusing to overwrite existing path: {e}", file=sys.stderr)
        return 1

    print(f"Created {path}")
    print("Reminder: add it to a plugin manually in plugins/<name>/plugin.source.json under")
    print('  extensions["com.mammon.plugins"].agents / .skills')
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
