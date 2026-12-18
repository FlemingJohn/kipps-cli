import { readYamlFile } from "../../engine/load-resources.js";
import { checkCampaignWorkflow } from "../../kipps-client/kipps-client.js";
import { campaignSchema } from "../../resources/campaign-schema.js";
import { kippsColors } from "../../theme.js";
import { formatResultTable, paintText, writeTableLines } from "../terminal-box.js";

export function runCampaignWorkflowCheckCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const filePath = argumentsList[0] ?? "examples/repairo/campaigns/save-contact-fields.yaml";
  const parsed = campaignSchema.parse(readYamlFile(filePath));
  const result = checkCampaignWorkflow(parsed);
  if (result.valid) {
    const lines = formatResultTable([
      { field: "status", value: paintText("workflow valid", kippsColors.success) },
      { field: "campaign", value: parsed.name },
      { field: "nodes", value: String(parsed.nodes.length) },
      { field: "edges", value: String(parsed.edges.length) },
    ]);
    writeTableLines(lines, writeLine);
    return;
  }
  const errorLines = formatResultTable(
    result.issues.map((issue) => ({
      field: "error",
      value: paintText(issue, kippsColors.danger),
    })),
  );
  writeTableLines(errorLines, writeLine);
}
