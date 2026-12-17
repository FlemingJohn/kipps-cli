import chalk from "chalk";
import { syncTemplates } from "../../kipps-client/kipps-client.js";

export function runTemplateSyncCommand(writeLine: (line: string) => void = console.log): void {
  const templates = syncTemplates();
  const approvedCount = templates.filter((template) => template.status === "approved").length;
  writeLine(chalk.green(`synced ${templates.length} template(s) with Meta (${approvedCount} approved)`));
}
