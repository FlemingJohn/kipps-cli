import chalk from "chalk";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { signInWithEmail } from "../kipps-client/kipps-client.js";

export async function runLoginCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): Promise<void> {
  const emailFlagIndex = argumentsList.indexOf("--email");
  const passwordFlagIndex = argumentsList.indexOf("--password");

  let email = emailFlagIndex !== -1 ? (argumentsList[emailFlagIndex + 1] ?? "") : "";
  let password = passwordFlagIndex !== -1 ? (argumentsList[passwordFlagIndex + 1] ?? "") : "";

  if (email.length === 0 || password.length === 0) {
    const promptReader = createInterface({ input: stdin, output: stdout });
    try {
      if (email.length === 0) {
        email = await promptReader.question("Email: ");
      }
      if (password.length === 0) {
        password = await promptReader.question("Password: ");
      }
    } finally {
      promptReader.close();
    }
  }

  const session = signInWithEmail(email, password);
  writeLine(chalk.green(`Signed in as ${session.email} (org: ${session.organizationName})`));
}
