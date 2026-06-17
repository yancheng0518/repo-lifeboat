import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { scanRepo } from "../src/scan.js";

function makeTempRepo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "repo-lifeboat-"));
  fs.mkdirSync(path.join(dir, ".git", "refs", "tags"), { recursive: true });
  fs.writeFileSync(path.join(dir, ".git", "config"), '[remote "origin"]\n\turl = https://github.com/example/demo.git\n');
  fs.writeFileSync(path.join(dir, "README.md"), "# demo\n");
  fs.writeFileSync(path.join(dir, "LICENSE"), "MIT\n");
  fs.mkdirSync(path.join(dir, ".github", "workflows"), { recursive: true });
  fs.writeFileSync(path.join(dir, ".github", "SECURITY.md"), "security\n");
  fs.writeFileSync(path.join(dir, "package-lock.json"), "{}\n");
  fs.writeFileSync(path.join(dir, ".git", "refs", "tags", "v1.0.0"), "tag\n");
  return dir;
}

test("scanRepo detects healthy signals", () => {
  const root = makeTempRepo();
  const report = scanRepo(root);
  assert.equal(report.isGitRepo, true);
  assert.equal(report.remotes.length, 1);
  assert.equal(report.score > 0, true);
  assert.equal(report.signals.find((s) => s.key === "ci").present, true);
  assert.equal(report.signals.find((s) => s.key === "license").present, true);
  assert.equal(report.tags.length, 1);
});
