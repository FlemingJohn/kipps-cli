import { listContacts } from "../../kipps-client/kipps-client.js";
import { formatBorderedTable, paintStatus, writeTableLines } from "../terminal-box.js";

export function runContactListCommand(writeLine: (line: string) => void = console.log): void {
  const contacts = listContacts();
  const lines = formatBorderedTable(
    [
      { title: "NAME", getValue: (contact) => contact.name },
      { title: "PHONE", getValue: (contact) => contact.phone },
      { title: "CITY", getValue: (contact) => contact.city },
      { title: "TICKET", getValue: (contact) => contact.ticketId },
      { title: "STATUS", getValue: (contact) => paintStatus(contact.ticketStatus) },
    ],
    contacts,
  );
  writeTableLines(lines, writeLine);
}
