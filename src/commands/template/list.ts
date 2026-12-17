import chalk from "chalk";
import { listTemplates } from "../../kipps-client/kipps-client.js";

export function runTemplateListCommand(writeLine: (line: string) => void = console.log): void {
  const templates = listTemplates();
  for (const template of templates) {
    const statusText =
      template.status === "approved"
        ? chalk.green(template.status)
        : template.status === "pending"
          ? chalk.yellow(template.status)
          : chalk.red(template.status);
    writeLine(`${chalk.bold(template.name.padEnd(26, " "))} ${template.category.padEnd(12, " ")} ${statusText}`);
  }
}
