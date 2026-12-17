import chalk from "chalk";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { sendMockChatMessage } from "../kipps-client/kipps-client.js";

export async function runChatCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): Promise<void> {
  const messageFlagIndex = argumentsList.indexOf("--message");
  const singleMessage = messageFlagIndex !== -1 ? argumentsList[messageFlagIndex + 1] : undefined;
  const agentName =
    argumentsList.find((argument, index) => argument !== "--message" && index !== messageFlagIndex + 1) ??
    "Repairo Service Agent";

  if (singleMessage !== undefined) {
    const reply = sendMockChatMessage(agentName, singleMessage);
    writeLine(chalk.green(`bot > ${reply.text}`));
    if (reply.traceSummary) {
      writeLine(chalk.gray(`      ${reply.traceSummary}`));
    }
    return;
  }

  writeLine(chalk.cyan(`Chatting with ${agentName}. Type "exit" to quit.`));
  const promptReader = createInterface({ input: stdin, output: stdout });
  try {
    while (true) {
      const userLine = await promptReader.question("you > ");
      if (userLine.trim() === "exit" || userLine.trim() === "quit") {
        break;
      }
      if (userLine.trim().length === 0) {
        continue;
      }
      const reply = sendMockChatMessage(agentName, userLine);
      writeLine(chalk.green(`bot > ${reply.text}`));
      if (reply.traceSummary) {
        writeLine(chalk.gray(`      ${reply.traceSummary}`));
      }
    }
  } finally {
    promptReader.close();
  }
}
