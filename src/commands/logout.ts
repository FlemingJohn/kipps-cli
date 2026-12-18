import { signOutSession } from "../kipps-client/kipps-client.js";
import { kippsColors } from "../theme.js";
import { formatResultTable, paintText, writeTableLines } from "./terminal-box.js";

export function runLogoutCommand(writeLine: (line: string) => void = console.log): void {
  signOutSession();
  const lines = formatResultTable([
    { field: "status", value: paintText("Signed out", kippsColors.warning) },
  ]);
  writeTableLines(lines, writeLine);
}
