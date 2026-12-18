import { applyResourceBundle } from "../engine/apply.js";
import { loadResourceFolder } from "../engine/load-resources.js";
import { kippsColors } from "../theme.js";
import { formatBorderedTable, paintText, writeTableLines } from "./terminal-box.js";

export function runApplyCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const folderPath = argumentsList[0] ?? "examples/repairo";
  const bundle = loadResourceFolder(folderPath);
  const summary = applyResourceBundle(bundle);

  const rows: Array<{ kind: string; name: string; detail: string }> = [];
  if (bundle.agent) {
    rows.push({ kind: "agent", name: bundle.agent.name, detail: bundle.agent.model });
  }
  for (const agentFunction of bundle.functions) {
    rows.push({ kind: "function", name: agentFunction.name, detail: `${agentFunction.method} ${agentFunction.url}` });
  }
  for (const template of bundle.templates) {
    rows.push({ kind: "template", name: template.name, detail: `${template.category} (${template.language})` });
  }
  for (const campaign of bundle.campaigns) {
    rows.push({ kind: "campaign", name: campaign.name, detail: campaign.status });
  }

  const lines = formatBorderedTable(
    [
      { title: "STATUS", getValue: () => paintText("✓", kippsColors.success) },
      { title: "TYPE", getValue: (row) => paintText(row.kind, kippsColors.muted) },
      { title: "NAME", getValue: (row) => row.name },
      { title: "DETAIL", getValue: (row) => row.detail },
    ],
    rows,
  );
  writeTableLines(lines, writeLine);

  writeLine(
    paintText(
      `applied ${summary.appliedAgents} agent, ${summary.appliedFunctions} functions, ${summary.appliedTemplates} templates, ${summary.appliedCampaigns} campaigns`,
      kippsColors.success,
    ),
  );
}
