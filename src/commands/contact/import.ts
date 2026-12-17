import chalk from "chalk";
import { readFileSync } from "node:fs";
import { importContactsFromCsv } from "../../kipps-client/kipps-client.js";

export function runContactImportCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const csvPath = argumentsList[0];
  if (!csvPath) {
    throw new Error("Usage: kipps contact import <csv-file>");
  }
  const csvContent = readFileSync(csvPath, "utf8");
  const importedCount = importContactsFromCsv(csvContent);
  writeLine(chalk.green(`imported ${importedCount} contacts from ${csvPath}`));
}
