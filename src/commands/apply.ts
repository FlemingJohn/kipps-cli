import chalk from "chalk";
import { applyResourceBundle } from "../engine/apply.js";
import { loadResourceFolder } from "../engine/load-resources.js";

export function runApplyCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const folderPath = argumentsList[0] ?? "examples/repairo";
  const bundle = loadResourceFolder(folderPath);
  const summary = applyResourceBundle(bundle);
  writeLine(
    chalk.green(
      `applied ${summary.appliedAgents} agent, ${summary.appliedFunctions} functions, ${summary.appliedTemplates} templates, ${summary.appliedCampaigns} campaigns`,
    ),
  );
}
