// The deny list every clip recorder checks the screen against (scripts/capture-guard.mjs), planted.

import assert from "node:assert/strict";
import test from "node:test";

import { denied } from "../scripts/capture-guard.mjs";

test("a host path, the account name, the provider, a key, a provider not answering and the replay provider each fail a take, by name", () => {
  assert.deepEqual(denied("Needs you: an approval, a loop's question"), []);
  // A vendor's name in plain text is no model id.
  assert.deepEqual(denied("Bookmarked from amazon.com; meta.json holds the rest"), []);
  for (const [text, what] of [
    ["REPORT.md at /Users/someone/projects", "a host path"],
    ["~/PersonalClawWork/capture-026/home", "a host path"],
    ["cd capture-027/workspace", "a host path"],
    ["rootdir: /private/var/folders/8q/abc/T/tmp.Q8YmiXPE0W/tidetable", "a host path"],
    ["cd tmp.Q8YmiXPE0W/tidetable", "a host path"],
    ["rootdir: /private/tmp/projects.q7Rt2x/tidetable", "a host path"],
    ["cd /tmp/projects.q7Rt2x/tidetable", "a host path"],
    ["signed in as golani", "the account name"],
    ["on us.anthropic.claude-sonnet", "the model provider"],
    ["on global.anthropic.claude-sonnet-5-5 · telemetry", "the model provider"],
    ["Agent · Auto · eu.amazon.nova-pro", "the model provider"],
    ["us-gov.anthropic.claude-3-haiku", "the model provider"],
    ["jp.anthropic.claude-sonnet-4-5", "the model provider"],
    ["us.deepseek.r1-v1:0", "the model provider"],
    ["anthropic.claude-3-5-sonnet-20240620-v1:0", "the model provider"],
    ["Embedded · amazon.titan-embed-text-v2:0", "the model provider"],
    ["Amazon Bedrock", "the model provider"],
    ["Chat provider not answering", "a chat provider not answering"],
    ["Model: Scripted", "the replay provider"],
    ["scripted-1 · 12% context", "the replay provider"],
    // Assembled here, so this file holds nothing shaped like a key.
    [`AKIA${"X".repeat(16)}`, "a key"],
    [`sk-${"x".repeat(20)}`, "a key"]
  ]) {
    assert.match(denied(text).join(), new RegExp(what), text);
  }
});
