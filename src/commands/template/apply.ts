import chalk from "chalk";
import { statSync } from "node:fs";
import { readYamlFile, readYamlFolder } from "../../engine/load-resources.js";
import { applyTemplate } from "../../kipps-client/kipps-client.js";
import { templateSchema } from "../../resources/template-schema.js";

export function runTemplateApplyCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const targetPath = argumentsList[0] ?? "examples/repairo/templates";
  const stats = statSync(targetPath);

  if (stats.isDirectory()) {
    const templates = readYamlFolder(targetPath).map((item) => templateSchema.parse(item));
    for (const template of templates) {
      applyTemplate(template);
    }
    writeLine(chalk.green(`applied ${templates.length} template(s)`));
    return;
  }

  if (stats.isFile()) {
    const template = templateSchema.parse(readYamlFile(targetPath));
    applyTemplate(template);
    writeLine(chalk.green(`applied template ${template.name}`));
    return;
  }

  writeLine(chalk.yellow("No templates found to apply."));
}
