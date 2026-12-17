import chalk from "chalk";
import { readYamlFile } from "../../engine/load-resources.js";
import { applyAgent } from "../../kipps-client/kipps-client.js";
import { agentSchema } from "../../resources/agent-schema.js";

export function runAgentApplyCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const filePath = argumentsList[0] ?? "examples/repairo/agent.yaml";
  const parsed = agentSchema.parse(readYamlFile(filePath));
  const saved = applyAgent(parsed);
  writeLine(chalk.green(`applied agent ${saved.name} (${saved.model})`));
}
