import { readYamlFile } from "../../engine/load-resources.js";
import { applyCampaign } from "../../kipps-client/kipps-client.js";
import { campaignSchema } from "../../resources/campaign-schema.js";
import { kippsColors } from "../../theme.js";
import { formatResultTable, paintStatus, paintText, writeTableLines } from "../terminal-box.js";

export function runCampaignApplyCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const filePath = argumentsList[0] ?? "examples/repairo/campaigns/save-contact-fields.yaml";
  const parsed = campaignSchema.parse(readYamlFile(filePath));
  const saved = applyCampaign(parsed);
  const lines = formatResultTable([
    { field: "action", value: paintText("applied campaign", kippsColors.success) },
    { field: "name", value: saved.name },
    { field: "status", value: paintStatus(saved.status) },
  ]);
  writeTableLines(lines, writeLine);
}
