import { Box, Text } from "ink";
import { Banner } from "../components/banner.js";
import { slashCommands } from "../components/slash-prompt.js";

export interface HomePaneProps {
  terminalWidth: number;
  organizationName: string;
  userEmail: string;
  activeAgentName: string;
  activeAgentModel: string;
  statusMessage?: string;
}

export function HomePane({
  terminalWidth,
  organizationName,
  userEmail,
  activeAgentName,
  activeAgentModel,
  statusMessage,
}: HomePaneProps) {
  const halfLength = Math.ceil(slashCommands.length / 2);
  const leftColumn = slashCommands.slice(0, halfLength);
  const rightColumn = slashCommands.slice(halfLength);

  return (
    <Box flexDirection="column" flexGrow={1} paddingX={1} paddingTop={1}>
      <Banner
        terminalWidth={terminalWidth}
        organizationName={organizationName}
        userEmail={userEmail}
        activeAgentName={activeAgentName}
        activeAgentModel={activeAgentModel}
      />

      <Box flexDirection="column" marginTop={1}>
        <Text bold color="#F8FAFC">
          Commands
        </Text>
        <Box flexDirection="row" gap={2} marginTop={0}>
          <Box flexDirection="column" width={46}>
            {leftColumn.map((command) => (
              <Box key={command.name}>
                <Text color="#C47DFF">{command.name.padEnd(12, " ")}</Text>
                <Text color="gray">{command.description}</Text>
              </Box>
            ))}
          </Box>
          {terminalWidth >= 96 ? (
            <Box flexDirection="column" width={46}>
              {rightColumn.map((command) => (
                <Box key={command.name}>
                  <Text color="#C47DFF">{command.name.padEnd(12, " ")}</Text>
                  <Text color="gray">{command.description}</Text>
                </Box>
              ))}
            </Box>
          ) : null}
        </Box>
        {terminalWidth < 96 ? (
          <Box flexDirection="column">
            {rightColumn.map((command) => (
              <Box key={command.name}>
                <Text color="#C47DFF">{command.name.padEnd(12, " ")}</Text>
                <Text color="gray">{command.description}</Text>
              </Box>
            ))}
          </Box>
        ) : null}
      </Box>

      {statusMessage ? (
        <Box marginTop={1}>
          <Text color="#C47DFF">● {statusMessage}</Text>
        </Box>
      ) : null}
    </Box>
  );
}
