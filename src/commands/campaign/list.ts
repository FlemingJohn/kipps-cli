import { listCampaigns } from "../../kipps-client/kipps-client.js";
import { formatBorderedTable, paintStatus, writeTableLines } from "../terminal-box.js";

export function runCampaignListCommand(writeLine: (line: string) => void = console.log): void {
  const campaigns = listCampaigns();
  const lines = formatBorderedTable(
    [
      { title: "CAMPAIGN", getValue: (campaign) => campaign.name },
      { title: "STATUS", getValue: (campaign) => paintStatus(campaign.status) },
      { title: "LEADS", getValue: (campaign) => String(campaign.leadsToday) },
      { title: "SAVED", getValue: (campaign) => String(campaign.savedCount) },
      { title: "ERRORS", getValue: (campaign) => String(campaign.errorCount) },
    ],
    campaigns,
  );
  writeTableLines(lines, writeLine);
}
