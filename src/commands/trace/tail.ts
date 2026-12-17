import chalk from "chalk";
import { listTraces } from "../../kipps-client/kipps-client.js";

export function runTraceTailCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const filterName = argumentsList[0]?.toLowerCase() ?? "";
  const traces = listTraces().filter((entry) => {
    if (filterName.length === 0) {
      return true;
    }
    return entry.functionName.toLowerCase().includes(filterName) || entry.stepName.toLowerCase().includes(filterName);
  });

  for (const entry of traces) {
    const statusText = entry.status === "ok" ? chalk.green(entry.status) : chalk.yellow(entry.status);
    writeLine(
      `${chalk.gray(entry.timestamp)}  ${chalk.bold(entry.functionName.padEnd(22, " "))} ${entry.stepName.padEnd(16, " ")} ${entry.summary.padEnd(24, " ")} ${String(entry.durationMilliseconds).padStart(4, " ")} ms  ${statusText}`,
    );
  }
}
