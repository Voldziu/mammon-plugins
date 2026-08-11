import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import os from "os";
import path from "path";
import { materializePlugins } from "./materialize_plugins.js";

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "mammon-"));
  fs.mkdirSync(path.join(root, "agents"), { recursive: true });
  fs.mkdirSync(path.join(root, "skills", "greet"), { recursive: true });
  fs.mkdirSync(path.join(root, "plugins", "starter"), { recursive: true });
  fs.writeFileSync(path.join(root, "agents", "hello.agent.md"), "AGENT");
  fs.writeFileSync(path.join(root, "skills", "greet", "SKILL.md"), "SKILL");
  fs.writeFileSync(
    path.join(root, "plugins", "starter", "plugin.source.json"),
    JSON.stringify({
      name: "starter",
      version: "1.0.0",
      description: "d",
      keywords: ["k"],
      extensions: {
        "com.mammon.plugins": {
          agents: ["./agents/hello.md"],
          skills: ["./skills/greet/"],
        },
      },
    })
  );
  return root;
}

test("copies sources, strips composition, emits claude + marketplace", () => {
  const root = fixture();
  materializePlugins(root);
  const pdir = path.join(root, "plugins", "starter");

  // sources copied
  assert.equal(fs.readFileSync(path.join(pdir, "agents", "hello.md"), "utf8"), "AGENT");
  assert.equal(fs.readFileSync(path.join(pdir, "skills", "greet", "SKILL.md"), "utf8"), "SKILL");

  // copilot served manifest strips composition namespace
  const served = JSON.parse(fs.readFileSync(path.join(pdir, "plugin.json"), "utf8"));
  assert.equal(served.extensions?.["com.mammon.plugins"], undefined);
  assert.equal(served.name, "starter");

  // claude manifest lists skills
  const claude = JSON.parse(
    fs.readFileSync(path.join(pdir, ".claude-plugin", "plugin.json"), "utf8")
  );
  assert.deepEqual(claude.skills, ["./skills/greet"]);

  // root marketplace indexes the plugin
  const mkt = JSON.parse(
    fs.readFileSync(path.join(root, ".claude-plugin", "marketplace.json"), "utf8")
  );
  assert.equal(mkt.plugins[0].name, "starter");
  assert.equal(mkt.plugins[0].source, "./plugins/starter");
});

test("is idempotent — source survives, second run matches first", () => {
  const root = fixture();
  materializePlugins(root);
  const pdir = path.join(root, "plugins", "starter");
  const claude1 = fs.readFileSync(path.join(pdir, ".claude-plugin", "plugin.json"), "utf8");
  const source1 = fs.readFileSync(path.join(pdir, "plugin.source.json"), "utf8");

  materializePlugins(root);
  const claude2 = fs.readFileSync(path.join(pdir, ".claude-plugin", "plugin.json"), "utf8");
  const source2 = fs.readFileSync(path.join(pdir, "plugin.source.json"), "utf8");

  assert.equal(claude2, claude1, "claude manifest must be stable across runs");
  assert.equal(source2, source1, "plugin.source.json must never be overwritten");
  assert.deepEqual(JSON.parse(claude2).skills, ["./skills/greet"]);
});

test("prunes stale materialized copies when a skill is removed", () => {
  const root = fixture();
  // add a second skill and compose both
  fs.mkdirSync(path.join(root, "skills", "farewell"), { recursive: true });
  fs.writeFileSync(path.join(root, "skills", "farewell", "SKILL.md"), "BYE");
  const srcPath = path.join(root, "plugins", "starter", "plugin.source.json");
  const src = JSON.parse(fs.readFileSync(srcPath, "utf8"));
  src.extensions["com.mammon.plugins"].skills = ["./skills/greet/", "./skills/farewell/"];
  fs.writeFileSync(srcPath, JSON.stringify(src));
  materializePlugins(root);
  const pdir = path.join(root, "plugins", "starter");
  assert.ok(fs.existsSync(path.join(pdir, "skills", "farewell")), "farewell materialized first");

  // remove farewell from composition and re-materialize
  src.extensions["com.mammon.plugins"].skills = ["./skills/greet/"];
  fs.writeFileSync(srcPath, JSON.stringify(src));
  materializePlugins(root);

  assert.ok(!fs.existsSync(path.join(pdir, "skills", "farewell")), "stale skill dir must be pruned");
  assert.ok(fs.existsSync(path.join(pdir, "skills", "greet")), "kept skill remains");
  const claude = JSON.parse(fs.readFileSync(path.join(pdir, ".claude-plugin", "plugin.json"), "utf8"));
  assert.deepEqual(claude.skills, ["./skills/greet"]);
});
