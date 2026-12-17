import chalk from "chalk";
import { readYamlFile } from "../../engine/load-resources.js";
import { checkCampaignWorkflow } from "../../kipps-client/kipps-client.js";
import { campaignSchema } from "../../resources/campaign-schema.js";

export function runCampaignWorkflowCheckCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const filePath = argumentsList[0] ?? "examples/repairo/campaigns/save-contact-fields.yaml";
  const parsed = campaignSchema.parse(readYamlFile(filePath));
  const result = checkCampaignWorkflow(parsed);
  if (result.valid) {
    writeLine(chalk.green(`workflow valid: ${parsed.name} (${parsed.nodes.length} nodes, ${parsed.edges.length} edges)`));
  } else {
    for (const issue of result.issues) {
      writeLine(chalk.red(`error: ${issue}`));
    }
  }
}
