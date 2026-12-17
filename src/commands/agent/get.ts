import chalk from "chalk";
import { getAgentByIdentifier } from "../../kipps-client/kipps-client.js";

export function runAgentGetCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const identifier = argumentsList[0];
  if (!identifier) {
    throw new Error("Usage: kipps agent get <id-or-name>");
  }
  const agent = getAgentByIdentifier(identifier);
  if (agent === undefined) {
    throw new Error(`Agent not found: ${identifier}`);
  }
  writeLine(chalk.bold(agent.name));
  writeLine(`id: ${agent.id ?? "none"}`);
  writeLine(`type: ${agent.type}`);
  writeLine(`model: ${agent.model}`);
  writeLine(`auto-reply: ${agent.autoReply ? "on" : "off"}`);
  writeLine(`languages: ${agent.languages.join(", ")}`);
  writeLine(`functions: ${agent.functions.join(", ")}`);
  writeLine(`knowledge base: ${agent.knowledgeBaseFiles.join(", ")}`);
}
