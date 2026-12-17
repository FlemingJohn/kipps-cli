import chalk from "chalk";
import { signOutSession } from "../kipps-client/kipps-client.js";

export function runLogoutCommand(writeLine: (line: string) => void = console.log): void {
  signOutSession();
  writeLine(chalk.gray("Signed out."));
}
