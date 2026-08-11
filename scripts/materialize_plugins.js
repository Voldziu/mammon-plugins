#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const NS = "com.mammon.plugins";
const AGENT_PLUGINS_SCHEMA = "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json";
const SPEC_FIELDS = new Set([
  "$schema", "name", "version", "description", "author",
  "homepage", "repository", "license", "keywords", "extensions",
]);

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDirRecursive(s, d);
    else fs.copyFileSync(s, d);
  }
}

// ./agents/foo.md -> ROOT/agents/foo.agent.md ; ./skills/bar/ -> ROOT/skills/bar
function resolveSource(root, relPath) {
  if (relPath.startsWith("./agents/")) {
    const base = path.basename(relPath, ".md");
    return path.join(root, "agents", `${base}.agent.md`);
  }
  if (relPath.startsWith("./skills/")) {
    const name = relPath.replace(/^\.\/skills\//, "").replace(/\/$/, "");
    return path.join(root, "skills", name);
  }
  return null;
}

export function materializePlugins(root) {
  const pluginsDir = path.join(root, "plugins");
  if (!fs.existsSync(pluginsDir)) {
    console.error(`No plugins dir at ${pluginsDir}`);
    process.exit(1);
  }

  const marketplacePlugins = [];
  let warnings = 0;

  const dirs = fs.readdirSync(pluginsDir, { withFileTypes: true })
    .filter((e) => e.isDirectory()).map((e) => e.name).sort();

  for (const dirName of dirs) {
    const pluginPath = path.join(pluginsDir, dirName);
    // Source of truth is the hand-authored plugin.source.json (holds composition).
    // The served plugin.json is generated below and must never be read back.
    const sourcePath = path.join(pluginPath, "plugin.source.json");
    if (!fs.existsSync(sourcePath)) continue;
    const manifestPath = path.join(pluginPath, "plugin.json");

    const meta = JSON.parse(fs.readFileSync(sourcePath, "utf8"));
    const composition = meta.extensions?.[NS] ?? {};
    const claudeSkills = [];

    // Prune previously generated artifacts so removed/renamed entries disappear.
    // Never touch plugin.source.json (the hand-authored source of truth).
    for (const gen of ["agents", "skills", ".claude-plugin", "plugin.json"]) {
      fs.rmSync(path.join(pluginPath, gen), { recursive: true, force: true });
    }

    for (const relPath of composition.agents ?? []) {
      const src = resolveSource(root, relPath);
      if (!src || !fs.existsSync(src)) { console.warn(`  \u26a0 ${dirName}: agent not found: ${relPath}`); warnings++; continue; }
      const dest = path.join(pluginPath, relPath.replace(/^\.\//, ""));
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(src, dest);
    }

    for (const relPath of composition.skills ?? []) {
      const src = resolveSource(root, relPath);
      if (!src || !fs.existsSync(src)) { console.warn(`  \u26a0 ${dirName}: skill not found: ${relPath}`); warnings++; continue; }
      const cleanRel = relPath.replace(/^\.\//, "").replace(/\/$/, "");
      copyDirRecursive(src, path.join(pluginPath, cleanRel));
      claudeSkills.push(`./${cleanRel}`);
    }

    // Copilot served manifest — spec fields only, composition namespace stripped.
    const served = { $schema: AGENT_PLUGINS_SCHEMA };
    for (const [k, v] of Object.entries(meta)) {
      if (!SPEC_FIELDS.has(k) || k === "$schema") continue;
      if (k === "extensions") continue; // drop composition; runtime uses directory discovery
      served[k] = v;
    }
    fs.writeFileSync(manifestPath, JSON.stringify(served, null, 2) + "\n");

    // Claude manifest.
    const claudeDir = path.join(pluginPath, ".claude-plugin");
    fs.mkdirSync(claudeDir, { recursive: true });
    const claude = {
      name: meta.name, version: meta.version, description: meta.description,
      author: meta.author, homepage: meta.homepage, repository: meta.repository,
      license: meta.license, keywords: meta.keywords, skills: claudeSkills,
    };
    for (const k of Object.keys(claude)) if (claude[k] === undefined) delete claude[k];
    fs.writeFileSync(path.join(claudeDir, "plugin.json"), JSON.stringify(claude, null, 2) + "\n");

    marketplacePlugins.push({
      name: meta.name, source: `./plugins/${dirName}`,
      description: meta.description, keywords: meta.keywords ?? [],
    });
  }

  const rootClaudeDir = path.join(root, ".claude-plugin");
  fs.mkdirSync(rootClaudeDir, { recursive: true });
  const marketplace = {
    name: "mammon-plugins",
    owner: { name: "Mikolaj Machalski" },
    description: "Mikolaj's personal agents & skills as installable plugins.",
    plugins: marketplacePlugins,
  };
  fs.writeFileSync(path.join(rootClaudeDir, "marketplace.json"), JSON.stringify(marketplace, null, 2) + "\n");

  console.log(`Materialized ${marketplacePlugins.length} plugin(s).` + (warnings ? ` ${warnings} warning(s).` : ""));
  return marketplace;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  materializePlugins(process.cwd());
}
