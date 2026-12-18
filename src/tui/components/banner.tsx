import { Box, Text } from "ink";
import { kippsColors } from "../../theme.js";

export interface BannerProps {
  terminalWidth: number;
  signedIn: boolean;
  organizationName: string;
  userEmail: string;
  activeAgentName: string;
  activeAgentModel: string;
}

export function Banner({
  terminalWidth,
  signedIn,
  organizationName,
  userEmail,
  activeAgentName,
  activeAgentModel,
}: BannerProps) {
  if (terminalWidth < 76) {
    return (
      <Box flexDirection="column" borderStyle="round" borderColor={kippsColors.border} paddingX={1}>
        <Text>
          <Text bold color={kippsColors.text}>
            kipps
          </Text>{" "}
          <Text color={kippsColors.accent}>●</Text> <Text color={kippsColors.muted}>v0.1.0</Text>
        </Text>
        {signedIn ? (
          <>
            <Text color={kippsColors.muted}>
              {organizationName} · {userEmail}
            </Text>
            <Text color={kippsColors.muted}>
              {activeAgentName} ({activeAgentModel})
            </Text>
          </>
        ) : (
          <Text color={kippsColors.accent}>Run /login to connect your organization</Text>
        )}
      </Box>
    );
  }

  return (
    <Box borderStyle="round" borderColor={kippsColors.border} paddingX={2} paddingY={0} gap={4}>
      <Box flexDirection="column">
        <Text bold color={kippsColors.text}>
          █ ▄▀
        </Text>
        <Text bold color={kippsColors.text}>
          █ ▀  █ █▀█ █▀█ █▀▀
        </Text>
        <Text bold color={kippsColors.text}>
          {"█ "}
          <Text color={kippsColors.accent}>●</Text>
          {"  █ █▄█ █▄█ ▄▄█"}
        </Text>
        <Text bold color={kippsColors.text}>
          {"       █   █"}
        </Text>
      </Box>

      <Box flexDirection="column" justifyContent="center">
        <Text>
          <Text bold color={kippsColors.text}>
            Welcome to Kipps CLI
          </Text>{" "}
          <Text color={kippsColors.muted}>v0.1.0</Text>
        </Text>
        {signedIn ? (
          <>
            <Text color={kippsColors.muted}>
              org: <Text color={kippsColors.text}>{organizationName}</Text> · {userEmail}
            </Text>
            <Text color={kippsColors.muted}>
              agent: <Text color={kippsColors.accent}>{activeAgentName}</Text> ({activeAgentModel})
            </Text>
          </>
        ) : (
          <>
            <Text color={kippsColors.warning}>status: not signed in</Text>
            <Text color={kippsColors.muted}>
              Run <Text color={kippsColors.accent}>/login</Text> to authenticate your organization
            </Text>
          </>
        )}
      </Box>
    </Box>
  );
}
