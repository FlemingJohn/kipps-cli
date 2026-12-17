import { writeFileSync } from "node:fs";
import chalk from "chalk";
import { exportContactsToCsv } from "../../kipps-client/kipps-client.js";

export function runContactExportCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const outputPath = argumentsList[0];
  const csvText = exportContactsToCsv();
  if (outputPath) {
    writeFileSync(outputPath, csvText, "utf8");
    writeLine(chalk.green(`exported contacts to ${outputPath}`));
    return;
  }
  writeLine(csvText);
}
