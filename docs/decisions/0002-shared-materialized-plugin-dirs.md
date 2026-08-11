# 0002. Shared materialized plugin dirs for Claude + Copilot

Date: 2026-08-11

## Status
Accepted

## Context
Copilot wants self-contained plugin dirs (files copied in); Claude reads
skill/agent paths from a manifest. We want one pipeline for both.

## Decision
Materialization copies sources into each `plugins/<name>/` dir and emits both a
Copilot served `plugin.json` and a Claude `.claude-plugin/plugin.json`, plus a
root `.claude-plugin/marketplace.json`. Both ecosystems consume the same
materialized dirs. Output is bot-committed to `main` by CI.

## Consequences
Skill/agent content is duplicated into plugin dirs (acceptable; keeps plugins
self-contained). A `paths` filter + `[skip ci]` prevents the bot commit from
retriggering CI.
