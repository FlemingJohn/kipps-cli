import { Box, Text } from "ink";

export interface BannerProps {
  terminalWidth: number;
  organizationName: string;
  userEmail: string;
  activeAgentName: string;
  activeAgentModel: string;
}

export function Banner({
  terminalWidth,
  organizationName,
  userEmail,
  activeAgentName,
  activeAgentModel,
}: BannerProps) {
  if (terminalWidth < 68) {
    return (
      <Box flexDirection="column" borderStyle="round" borderColor="#4B5563" paddingX={1}>
        <Text>
          <Text bold color="#F8FAFC">
            kipps
          </Text>{" "}
          <Text color="#C47DFF">●</Text> <Text color="gray">v0.1.0</Text>
        </Text>
        <Text color="gray">
          {organizationName} · {userEmail}
        </Text>
        <Text color="gray">
          {activeAgentName} ({activeAgentModel})
        </Text>
      </Box>
    );
  }

  return (
    <Box borderStyle="round" borderColor="#4B5563" paddingX={2} paddingY={0} gap={4}>
      <Box flexDirection="column">
        <Text bold color="#F8FAFC">
          █ ▄▀
        </Text>
        <Text bold color="#F8FAFC">
          █ ▀  █ █▀█ █▀█ █▀▀
        </Text>
        <Text bold color="#F8FAFC">
          {"█ "}
          <Text color="#C47DFF">●</Text>
          {"  █ █▄█ █▄█ ▄▄█"}
        </Text>
        <Text bold color="#F8FAFC">
          {"       █   █"}
        </Text>
      </Box>

      <Box flexDirection="column" justifyContent="center">
        <Text>
          <Text bold color="#F8FAFC">
            Welcome to Kipps CLI
          </Text>{" "}
          <Text color="gray">v0.1.0</Text>
        </Text>
        <Text color="gray">
          org: <Text color="#F8FAFC">{organizationName}</Text> · {userEmail}
        </Text>
        <Text color="gray">
          agent: <Text color="#C47DFF">{activeAgentName}</Text> ({activeAgentModel})
        </Text>
      </Box>
    </Box>
  );
}
