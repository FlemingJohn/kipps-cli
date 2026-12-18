import { statSync } from "node:fs";
import { readYamlFile, readYamlFolder } from "../../engine/load-resources.js";
import { applyTemplate } from "../../kipps-client/kipps-client.js";
import { templateSchema } from "../../resources/template-schema.js";
import { kippsColors } from "../../theme.js";
import { formatResultTable, paintText, writeTableLines } from "../terminal-box.js";

export function runTemplateApplyCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const targetPath = argumentsList[0] ?? "examples/repairo/templates";
  const stats = statSync(targetPath);

  if (stats.isDirectory()) {
    const templates = readYamlFolder(targetPath).map((item) => templateSchema.parse(item));
    for (const template of templates) {
      applyTemplate(template);
    }
    writeTableLines(
      formatResultTable([
        { field: "action", value: paintText("applied templates", kippsColors.success) },
        { field: "count", value: String(templates.length) },
      ]),
      writeLine,
    );
    return;
  }

  if (stats.isFile()) {
    const template = templateSchema.parse(readYamlFile(targetPath));
    applyTemplate(template);
    writeTableLines(
      formatResultTable([
        { field: "action", value: paintText("applied template", kippsColors.success) },
        { field: "name", value: template.name },
      ]),
      writeLine,
    );
    return;
  }

  writeTableLines(
    formatResultTable([{ field: "status", value: paintText("No templates found to apply.", kippsColors.warning) }]),
    writeLine,
  );
}
