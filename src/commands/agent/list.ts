import chalk from "chalk";
import { listAgents } from "../../kipps-client/kipps-client.js";

export function runAgentListCommand(writeLine: (line: string) => void = console.log): void {
  const agents = listAgents();
  for (const agent of agents) {
    const autoReplyText = agent.autoReply ? chalk.green("on") : chalk.yellow("off");
    writeLine(
      `${chalk.bold(agent.name.padEnd(25, " "))} ${agent.type.padEnd(10, " ")} ${agent.model.padEnd(18, " ")} auto-reply:${autoReplyText}  functions:${agent.functions.length}`,
    );
  }
}
