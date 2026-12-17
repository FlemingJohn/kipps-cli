import chalk from "chalk";
import { readYamlFile } from "../../engine/load-resources.js";
import { applyCampaign } from "../../kipps-client/kipps-client.js";
import { campaignSchema } from "../../resources/campaign-schema.js";

export function runCampaignApplyCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const filePath = argumentsList[0] ?? "examples/repairo/campaigns/save-contact-fields.yaml";
  const parsed = campaignSchema.parse(readYamlFile(filePath));
  const saved = applyCampaign(parsed);
  writeLine(chalk.green(`applied campaign ${saved.name} (${saved.status})`));
}
