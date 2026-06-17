#!/usr/bin/env node
import path from "node:path";
import { scanRepo } from "./scan.js";
import { toMarkdown } from "./report.js";

function parseArgs(argv) {
  const args = { format: "md", root: process.cwd() };
  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--json") args.format = "json";
    else if (arg === "--md") args.format = "md";
    else if (arg === "--root") args.root = argv[++i];
    else if (arg === "--help" || arg === "-h") args.help = true;
  }
  return args;
}

function printHelp() {
  console.log(`repo-lifeboat\n\nUsage:\n  repo-lifeboat --root <path> [--md|--json]\n\nOptions:\n  --root   Path to a git repository\n  --md     Output Markdown (default)\n  --json   Output JSON\n`);
}

const args = parseArgs(process.argv);
if (args.help) {
  printHelp();
  process.exit(0);
}

const report = scanRepo(path.resolve(args.root));
if (args.format === "json") {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(toMarkdown(report));
}
