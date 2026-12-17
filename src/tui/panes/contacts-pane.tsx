import { Box, Text, useInput } from "ink";
import { useState } from "react";
import { listContacts } from "../../kipps-client/kipps-client.js";
import type { ContactResource } from "../../resources/contact-schema.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";
import { Table, type TableColumn } from "../components/table.js";

export interface ContactsPaneProps {
  promptEmpty: boolean;
}

const contactColumns: Array<TableColumn<ContactResource>> = [
  { key: "name", title: "NAME", width: 18, getValue: (contact) => contact.name },
  { key: "phone", title: "PHONE", width: 16, getValue: (contact) => contact.phone },
  { key: "ticket", title: "TICKET", width: 10, getValue: (contact) => contact.ticketId },
  { key: "appliance", title: "APPLIANCE", width: 19, getValue: (contact) => contact.applianceType },
  {
    key: "status",
    title: "STATUS",
    width: 24,
    getValue: (contact) => contact.ticketStatus,
    getColor: (contact) => (contact.ticketStatus.includes("safety") ? "red" : "green"),
  },
];

export function ContactsPane({ promptEmpty }: ContactsPaneProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const contacts = listContacts();
  const safeIndex = Math.min(selectedIndex, Math.max(0, contacts.length - 1));
  const selectedContact = contacts[safeIndex];

  useInput(
    (_input, key) => {
      if (key.upArrow) {
        setSelectedIndex(Math.max(0, safeIndex - 1));
      } else if (key.downArrow) {
        setSelectedIndex(Math.min(Math.max(0, contacts.length - 1), safeIndex + 1));
      }
    },
    { isActive: promptEmpty },
  );

  return (
    <Box flexDirection="column" flexGrow={1} justifyContent="space-between">
      <Box flexDirection="column">
        <Box paddingY={1}>
          <Table columns={contactColumns} rows={contacts} selectedIndex={safeIndex} emptyText="No contacts found." />
        </Box>

        {selectedContact ? (
          <Box
            flexDirection="column"
            paddingX={1}
            paddingY={1}
            borderStyle="single"
            borderBottom={false}
            borderLeft={false}
            borderRight={false}
            borderColor="#4B5563"
          >
            <Text bold color="#F8FAFC">
              <Text color="#C47DFF">● </Text>
              {selectedContact.name} · {selectedContact.city}
            </Text>
            <Text color="gray">tags: {selectedContact.tags.join(", ")}</Text>
            <Text color="#F8FAFC">last message: {selectedContact.lastMessage}</Text>
          </Box>
        ) : null}
      </Box>

      <KeybindingsFooter hints={[{ key: "↑↓", action: "move" }]} />
    </Box>
  );
}
