import { Box, Text, useInput } from "ink";
import { useState } from "react";
import { listContacts } from "../../kipps-client/kipps-client.js";
import type { ContactResource } from "../../resources/contact-schema.js";
import { getStatusColor, kippsColors } from "../../theme.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";
import { Table, type TableColumn } from "../components/table.js";

export interface ContactsPaneProps {
  promptEmpty: boolean;
}

const contactColumns: Array<TableColumn<ContactResource>> = [
  { key: "name", title: "NAME", getValue: (contact) => contact.name },
  { key: "phone", title: "PHONE", getValue: (contact) => contact.phone },
  { key: "city", title: "CITY", getValue: (contact) => contact.city },
  { key: "ticket", title: "TICKET", getValue: (contact) => contact.ticketId },
  {
    key: "status",
    title: "STATUS",
    getValue: (contact) => contact.ticketStatus,
    getColor: (contact) => getStatusColor(contact.ticketStatus),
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
      <Box flexDirection="column" paddingTop={1}>
        <Table columns={contactColumns} rows={contacts} selectedIndex={safeIndex} emptyText="No contacts found." />

        {selectedContact ? (
          <Box flexDirection="column" paddingX={2} marginTop={1}>
            <Text wrap="truncate">
              <Text color={kippsColors.accent}>● </Text>
              <Text bold color={kippsColors.text}>
                {selectedContact.name}
              </Text>{" "}
              <Text color={kippsColors.muted}>({selectedContact.applianceType})</Text>
            </Text>
            <Text wrap="truncate" color={kippsColors.muted}>
              {"  tags          "}
              <Text color={kippsColors.text}>{selectedContact.tags.join(", ")}</Text>
            </Text>
            <Text wrap="truncate" color={kippsColors.muted}>
              {"  last message  "}
              <Text color={kippsColors.text}>{selectedContact.lastMessage}</Text>
            </Text>
          </Box>
        ) : null}
      </Box>

      <KeybindingsFooter hints={[{ key: "↑↓", action: "move" }]} />
    </Box>
  );
}
