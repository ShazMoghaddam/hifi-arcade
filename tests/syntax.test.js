// Every script the app loads must at least parse. A typo in one module stops the whole app,
// so this catches it even in files the other tests never import.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const scripts = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? scripts(p) : p.endsWith(".js") ? [p] : [];
});

test("every script in js/ and the service worker parses", () => {
  for (const file of [...scripts("js"), "sw.js"]) {
    const run = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    assert.equal(run.status, 0, `${file}: ${run.stderr}`);
  }
});
