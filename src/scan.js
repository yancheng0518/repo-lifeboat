import fs from "node:fs";
import path from "node:path";

const DEFAULT_REMOTE_NAMES = ["origin", "upstream", "backup", "mirror"];
const SIGNALS = [
  { key: "ci", label: "CI workflow", patterns: [".github/workflows"] },
  { key: "readme", label: "README", patterns: ["README.md", "README", "readme.md"] },
  { key: "license", label: "License", patterns: ["LICENSE", "LICENSE.md", "LICENSE.txt", "COPYING"] },
  { key: "security", label: "Security policy", patterns: [".github/SECURITY.md", "SECURITY.md"] },
  { key: "codeowners", label: "CODEOWNERS", patterns: [".github/CODEOWNERS", "CODEOWNERS"] },
  { key: "changelog", label: "Changelog", patterns: ["CHANGELOG.md", "HISTORY.md"] },
  { key: "release", label: "Release tags", patterns: [".git/refs/tags"] },
  { key: "lockfile", label: "Lockfile", patterns: ["package-lock.json", "pnpm-lock.yaml", "yarn.lock", "Cargo.lock", "poetry.lock"] }
];

function existsAny(root, rels) {
  return rels.some((rel) => fs.existsSync(path.join(root, rel)));
}

function readTextIfExists(filePath) {
  try {
    return fs.readFileSync(filePath, "utf8");
  } catch {
    return "";
  }
}

export function scanRepo(rootDir) {
  const gitDir = path.join(rootDir, ".git");
  const isGitRepo = fs.existsSync(gitDir);
  const remotes = parseRemotes(readTextIfExists(path.join(gitDir, "config")));
  const tags = listTags(path.join(gitDir, "refs", "tags"));
  const signals = SIGNALS.map((signal) => ({
    ...signal,
    present: signal.key === "release" ? tags.length > 0 : existsAny(rootDir, signal.patterns)
  }));

  const findings = [];
  if (!isGitRepo) findings.push("No .git directory found.");
  if (remotes.length === 0) findings.push("No git remotes configured.");
  if (!signals.find((s) => s.key === "ci")?.present) findings.push("No CI workflow found.");
  if (!signals.find((s) => s.key === "license")?.present) findings.push("No license file found.");
  if (!signals.find((s) => s.key === "security")?.present) findings.push("No security policy found.");

  return {
    rootDir,
    isGitRepo,
    remotes,
    tags,
    signals,
    findings,
    score: scoreReport({ isGitRepo, remotes, tags, signals })
  };
}

function parseRemotes(configText) {
  const lines = configText.split(/\r?\n/);
  const remotes = [];
  let current = null;
  for (const line of lines) {
    const header = line.match(/^\s*\[remote "(.+)"\]\s*$/);
    if (header) {
      current = { name: header[1], url: "" };
      remotes.push(current);
      continue;
    }
    const url = line.match(/^\s*url\s*=\s*(.+)\s*$/);
    if (current && url) current.url = url[1];
  }
  return remotes.length ? remotes : DEFAULT_REMOTE_NAMES.map((name) => ({ name, url: "" })).filter(() => false);
}

function listTags(tagsDir) {
  if (!fs.existsSync(tagsDir)) return [];
  const tags = [];
  const walk = (dir, prefix = "") => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const rel = path.join(prefix, entry.name);
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full, rel);
      else tags.push(rel.replaceAll(path.sep, "/"));
    }
  };
  walk(tagsDir);
  return tags;
}

function scoreReport({ isGitRepo, remotes, tags, signals }) {
  let score = 0;
  if (isGitRepo) score += 20;
  if (remotes.length > 0) score += 20;
  if (signals.some((s) => s.key === "ci" && s.present)) score += 15;
  if (signals.some((s) => s.key === "readme" && s.present)) score += 10;
  if (signals.some((s) => s.key === "license" && s.present)) score += 10;
  if (signals.some((s) => s.key === "security" && s.present)) score += 10;
  if (tags.length > 0) score += 15;
  if (signals.some((s) => s.key === "lockfile" && s.present)) score += 10;
  return Math.min(score, 100);
}
