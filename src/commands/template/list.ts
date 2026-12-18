import { listTemplates } from "../../kipps-client/kipps-client.js";
import { formatBorderedTable, paintStatus, writeTableLines } from "../terminal-box.js";

export function runTemplateListCommand(writeLine: (line: string) => void = console.log): void {
  const templates = listTemplates();
  const lines = formatBorderedTable(
    [
      { title: "TEMPLATE", getValue: (template) => template.name },
      { title: "CATEGORY", getValue: (template) => template.category },
      { title: "LANG", getValue: (template) => template.language },
      { title: "STATUS", getValue: (template) => paintStatus(template.status) },
    ],
    templates,
  );
  writeTableLines(lines, writeLine);
}
