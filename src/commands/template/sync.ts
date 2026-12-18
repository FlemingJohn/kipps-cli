import { syncTemplates } from "../../kipps-client/kipps-client.js";
import { kippsColors } from "../../theme.js";
import { formatResultTable, paintText, writeTableLines } from "../terminal-box.js";

export function runTemplateSyncCommand(writeLine: (line: string) => void = console.log): void {
  const templates = syncTemplates();
  const approvedCount = templates.filter((template) => template.status === "approved").length;
  const lines = formatResultTable([
    { field: "action", value: paintText("synced templates with Meta", kippsColors.success) },
    { field: "total", value: String(templates.length) },
    { field: "approved", value: paintText(`${approvedCount} approved`, kippsColors.success) },
  ]);
  writeTableLines(lines, writeLine);
}
