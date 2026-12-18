import { readFileSync } from "node:fs";
import { importContactsFromCsv } from "../../kipps-client/kipps-client.js";
import { kippsColors } from "../../theme.js";
import { formatResultTable, paintText, writeTableLines } from "../terminal-box.js";

export function runContactImportCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const csvPath = argumentsList[0];
  if (!csvPath) {
    throw new Error("Usage: kipps contact import <csv-file>");
  }
  const csvContent = readFileSync(csvPath, "utf8");
  const importedCount = importContactsFromCsv(csvContent);
  const lines = formatResultTable([
    { field: "action", value: paintText("imported contacts", kippsColors.success) },
    { field: "count", value: String(importedCount) },
    { field: "file", value: csvPath },
  ]);
  writeTableLines(lines, writeLine);
}
