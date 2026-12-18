import { startCampaign } from "../../kipps-client/kipps-client.js";
import { kippsColors } from "../../theme.js";
import { formatResultTable, paintStatus, paintText, writeTableLines } from "../terminal-box.js";

export function runCampaignStartCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const campaignUuid = argumentsList[0];
  if (!campaignUuid) {
    throw new Error("Usage: kipps campaign start <uuid-or-name>");
  }
  const campaign = startCampaign(campaignUuid);
  const lines = formatResultTable([
    { field: "action", value: paintText("started campaign", kippsColors.success) },
    { field: "name", value: campaign.name },
    { field: "status", value: paintStatus(campaign.status) },
  ]);
  writeTableLines(lines, writeLine);
}
