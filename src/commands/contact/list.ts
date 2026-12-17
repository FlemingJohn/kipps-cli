import chalk from "chalk";
import { listContacts } from "../../kipps-client/kipps-client.js";

export function runContactListCommand(writeLine: (line: string) => void = console.log): void {
  const contacts = listContacts();
  for (const contact of contacts) {
    writeLine(
      `${chalk.bold(contact.name.padEnd(18, " "))} ${contact.phone.padEnd(15, " ")} ${contact.ticketId.padEnd(9, " ")} ${contact.ticketStatus}`,
    );
  }
}
