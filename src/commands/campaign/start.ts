import chalk from "chalk";
import { startCampaign } from "../../kipps-client/kipps-client.js";

export function runCampaignStartCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const campaignUuid = argumentsList[0];
  if (!campaignUuid) {
    throw new Error("Usage: kipps campaign start <uuid-or-name>");
  }
  const campaign = startCampaign(campaignUuid);
  writeLine(chalk.green(`started campaign ${campaign.name}`));
}
