import { Box, Text } from "ink";
import { slashCommands } from "../components/slash-prompt.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";

export function HelpPane() {
  const halfLength = Math.ceil(slashCommands.length / 2);
  const leftColumn = slashCommands.slice(0, halfLength);
  const rightColumn = slashCommands.slice(halfLength);

  return (
    <Box flexDirection="column" flexGrow={1} justifyContent="space-between">
      <Box flexDirection="column" paddingX={1} paddingY={1}>
        <Text bold color="#F8FAFC">
          <Text color="#C47DFF">● </Text>
          Help & Command Reference
        </Text>

        <Box flexDirection="row" gap={2} marginTop={1}>
          <Box flexDirection="column" width={46}>
            {leftColumn.map((command) => (
              <Box key={command.name}>
                <Text color="#C47DFF">{command.name.padEnd(12, " ")}</Text>
                <Text color="gray">{command.description}</Text>
              </Box>
            ))}
          </Box>
          <Box flexDirection="column" width={46}>
            {rightColumn.map((command) => (
              <Box key={command.name}>
                <Text color="#C47DFF">{command.name.padEnd(12, " ")}</Text>
                <Text color="gray">{command.description}</Text>
              </Box>
            ))}
          </Box>
        </Box>

        <Box
          flexDirection="column"
          marginTop={1}
          paddingTop={1}
          borderStyle="single"
          borderBottom={false}
          borderLeft={false}
          borderRight={false}
          borderColor="#4B5563"
        >
          <Text bold color="#F8FAFC">
            Terminal CLI Commands
          </Text>
          <Text color="gray">
            kipps ui · login · logout · whoami · doctor · diff · apply · chat
          </Text>
          <Text color="gray">
            kipps agent list|get|apply|duplicate · campaign list|apply|start|workflow-check
          </Text>
          <Text color="gray">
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
