import chalk from "chalk";
import { listCampaigns } from "../../kipps-client/kipps-client.js";

export function runCampaignListCommand(writeLine: (line: string) => void = console.log): void {
  const campaigns = listCampaigns();
  for (const campaign of campaigns) {
    const statusText = campaign.status === "running" ? chalk.green(campaign.status) : chalk.yellow(campaign.status);
    writeLine(
      `${chalk.bold(campaign.name.padEnd(32, " "))} ${statusText.padEnd(18, " ")} leads:${campaign.leadsToday} saved:${campaign.savedCount} errors:${campaign.errorCount}`,
    );
  }
}
