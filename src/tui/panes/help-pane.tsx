import { Box, Text } from "ink";
import { kippsColors } from "../../theme.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";
import { Table, type TableColumn } from "../components/table.js";

interface HelpRow {
  command: string;
  description: string;
}

const helpRows: HelpRow[] = [
  { command: "/home · /help", description: "Welcome screen or this command reference" },
  { command: "/login · /logout · /whoami", description: "Authenticate or inspect your active org" },
  { command: "/agents · /campaigns · /contacts", description: "Browse org agents, workflows, and tickets" },
  { command: "/templates · /sync", description: "View WhatsApp templates and sync with Meta" },
  { command: "/chat · /traces · /clear", description: "Talk to active agent and inspect tool calls" },
  { command: "/doctor · /diff · /apply", description: "Health check, diff, and apply YAML files" },
  { command: "/quit", description: "Exit kipps" },
];

const helpColumns: Array<TableColumn<HelpRow>> = [
  { key: "command", title: "SLASH COMMANDS", getValue: (row) => row.command, getColor: () => kippsColors.accent },
  { key: "description", title: "DESCRIPTION", getValue: (row) => row.description, getColor: () => kippsColors.muted },
];

export function HelpPane() {
  return (
    <Box flexDirection="column" flexGrow={1} justifyContent="space-between">
      <Box flexDirection="column" paddingTop={1}>
        <Box paddingX={2}>
          <Text bold color={kippsColors.text}>
            <Text color={kippsColors.accent}>● </Text>
            Help & Command Reference
          </Text>
        </Box>

        <Table columns={helpColumns} rows={helpRows} selectable={false} />

        <Box flexDirection="column" paddingX={2} marginTop={1}>
          <Text bold color={kippsColors.text}>
            Terminal CLI Commands
          </Text>
          <Text color={kippsColors.muted}>
            kipps ui · login · logout · whoami · doctor · diff · apply · chat
          </Text>
          <Text color={kippsColors.muted}>
            kipps agent list|get|apply|duplicate · campaign list|apply|start|workflow-check
          </Text>
          <Text color={kippsColors.muted}>
            kipps contact list|import|export · template list|apply|sync · trace tail
          </Text>
        </Box>
      </Box>

      <KeybindingsFooter
        hints={[
          { key: "/", action: "open command menu" },
          { key: "Tab", action: "autocomplete" },
          { key: "↑↓", action: "navigate list" },
          { key: "Esc", action: "clear prompt" },
        ]}
      />
    </Box>
  );
}
