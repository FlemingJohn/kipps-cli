import chalk from "chalk";
import { diffResourceBundle } from "../engine/diff.js";
import { loadResourceFolder } from "../engine/load-resources.js";

export function runDiffCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const folderPath = argumentsList[0] ?? "examples/repairo";
  const bundle = loadResourceFolder(folderPath);
  const changes = diffResourceBundle(bundle);

  for (const change of changes) {
    if (change.operation === "create") {
      writeLine(chalk.green(`+ ${change.kind.padEnd(9, " ")} ${change.name.padEnd(24, " ")} (${change.summary})`));
    } else if (change.operation === "update") {
      writeLine(chalk.yellow(`~ ${change.kind.padEnd(9, " ")} ${change.name.padEnd(24, " ")} ${change.summary}`));
    } else if (change.operation === "warning") {
      writeLine(chalk.magenta(`! ${change.kind.padEnd(9, " ")} ${change.name.padEnd(24, " ")} ${change.summary}`));
    } else {
      writeLine(chalk.gray(`= ${change.kind.padEnd(9, " ")} ${change.name.padEnd(24, " ")} (${change.summary})`));
    }
  }
}
