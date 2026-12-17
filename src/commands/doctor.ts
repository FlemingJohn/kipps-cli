import chalk from "chalk";
import { listAgents, runDoctorChecks } from "../kipps-client/kipps-client.js";

export function runDoctorCommand(writeLine: (line: string) => void = console.log): void {
  const primaryAgent = listAgents()[0];
  const checks = runDoctorChecks();
  writeLine(`agent ${chalk.bold(primaryAgent?.name ?? "Unknown")}`);

  let problemCount = 0;
  for (const check of checks) {
    const paddedLabel = `  ${check.label} `.padEnd(24, ".");
    const statusText = check.passed ? chalk.green(check.detail) : `${chalk.red("FAIL")}  ${check.detail}`;
    if (!check.passed) {
      problemCount += 1;
    }
    writeLine(`${paddedLabel} ${statusText}`);
  }

  if (problemCount === 0) {
    writeLine(chalk.green("0 problems found."));
  } else {
    writeLine(chalk.yellow(`${problemCount} problem found: enable billing on the Gemini key, or switch the model.`));
  }
}
