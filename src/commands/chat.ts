import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { sendMockChatMessage } from "../kipps-client/kipps-client.js";
import { kippsColors } from "../theme.js";
import { formatResultTable, paintText, writeTableLines } from "./terminal-box.js";

export async function runChatCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): Promise<void> {
  const messageFlagIndex = argumentsList.indexOf("--message");
  const singleMessage = messageFlagIndex !== -1 ? argumentsList[messageFlagIndex + 1] : undefined;
  const agentName =
    argumentsList.find((argument, index) => argument !== "--message" && index !== messageFlagIndex + 1) ??
    "Repairo Service Agent";

  if (singleMessage !== undefined) {
    const reply = sendMockChatMessage(agentName, singleMessage);
    const rows = [
      { field: "agent", value: paintText(agentName, kippsColors.accent) },
      { field: "reply", value: paintText(reply.text, kippsColors.text) },
    ];
    if (reply.traceSummary) {
      rows.push({ field: "trace", value: paintText(reply.traceSummary, kippsColors.muted) });
    }
    writeTableLines(formatResultTable(rows), writeLine);
    return;
  }

  writeTableLines(
    formatResultTable([
      { field: "agent", value: paintText(agentName, kippsColors.accent) },
      { field: "hint", value: paintText('Type a message or "exit" to quit', kippsColors.muted) },
    ]),
    writeLine,
  );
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
      writeLine(paintText(`bot > ${reply.text}`, kippsColors.text));
      if (reply.traceSummary) {
        writeLine(paintText(`      ${reply.traceSummary}`, kippsColors.muted));
      }
    }
  } finally {
    promptReader.close();
  }
}
