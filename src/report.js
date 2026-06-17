export function toMarkdown(report) {
  const lines = [];
  lines.push(`# Repo Lifeboat Report`);
  lines.push("");
  lines.push(`- Root: \`${report.rootDir}\``);
  lines.push(`- Score: **${report.score}/100**`);
  lines.push(`- Git repo: ${report.isGitRepo ? "yes" : "no"}`);
  lines.push(`- Remotes: ${report.remotes.length ? report.remotes.map((r) => `${r.name}${r.url ? ` (${r.url})` : ""}`).join(", ") : "none"}`);
  lines.push(`- Tags: ${report.tags.length}`);
  lines.push("");
  lines.push("## Signals");
  for (const signal of report.signals) {
    lines.push(`- ${signal.present ? "[x]" : "[ ]"} ${signal.label}`);
  }
  lines.push("");
  lines.push("## Findings");
  if (report.findings.length === 0) lines.push("- No major gaps detected.");
  else for (const finding of report.findings) lines.push(`- ${finding}`);
  return lines.join("\n");
}
