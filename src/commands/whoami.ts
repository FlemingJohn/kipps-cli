import chalk from "chalk";
import { getAccountSummary } from "../kipps-client/kipps-client.js";

export function runWhoamiCommand(writeLine: (line: string) => void = console.log): void {
  const account = getAccountSummary();
  if (account.email.length === 0) {
    writeLine(chalk.yellow("Not signed in. Run `kipps login`."));
    return;
  }
  writeLine(`user: ${chalk.cyan(account.email)}`);
  writeLine(`organization: ${chalk.cyan(account.organizationName)}`);
  writeLine(`api-key: ${account.apiKeyPresent ? chalk.green("present") : chalk.red("missing")}`);
}
