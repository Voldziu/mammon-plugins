import pytest
from pathlib import Path
from scaffold import make_skill, make_agent


def test_make_skill_creates_layout(tmp_path):
    make_skill(tmp_path, "greet")
    base = tmp_path / "skills" / "greet"
    assert (base / "SKILL.md").exists()
    assert (base / "scripts").is_dir()
    assert (base / "references").is_dir()
    assert (base / "assets").is_dir()
    assert "name: greet" in (base / "SKILL.md").read_text()


def test_make_agent_creates_file(tmp_path):
    make_agent(tmp_path, "hello-reviewer")
    f = tmp_path / "agents" / "hello-reviewer.agent.md"
    assert f.exists()
    assert "name: hello-reviewer" in f.read_text()


def test_refuses_overwrite(tmp_path):
    make_skill(tmp_path, "greet")
    with pytest.raises(FileExistsError):
        make_skill(tmp_path, "greet")
