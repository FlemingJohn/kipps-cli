import { duplicateAgent } from "../../kipps-client/kipps-client.js";
import { kippsColors } from "../../theme.js";
import { formatResultTable, paintText, writeTableLines } from "../terminal-box.js";

export function runAgentDuplicateCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const identifier = argumentsList[0];
  if (!identifier) {
    throw new Error("Usage: kipps agent duplicate <id-or-name>");
  }
  const copy = duplicateAgent(identifier);
  const lines = formatResultTable([
    { field: "action", value: paintText("duplicated agent", kippsColors.success) },
    { field: "name", value: copy.name },
    { field: "id", value: copy.id ?? "none" },
  ]);
  writeTableLines(lines, writeLine);
}
