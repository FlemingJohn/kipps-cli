import chalk from "chalk";
import { duplicateAgent } from "../../kipps-client/kipps-client.js";

export function runAgentDuplicateCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const identifier = argumentsList[0];
  if (!identifier) {
    throw new Error("Usage: kipps agent duplicate <id-or-name>");
  }
  const copy = duplicateAgent(identifier);
  writeLine(chalk.green(`duplicated agent as ${copy.name} (${copy.id})`));
}
