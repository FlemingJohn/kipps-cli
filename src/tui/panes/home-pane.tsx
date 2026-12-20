import { Box, Text } from "ink";
import { kippsColors } from "../../theme.js";
import { Banner } from "../components/banner.js";

export interface HomePaneProps {
  terminalWidth: number;
  signedIn: boolean;
  organizationName: string;
  userEmail: string;
  activeAgentName: string;
  activeAgentModel: string;
  statusMessage?: string;
}

export function HomePane({
  terminalWidth,
  signedIn,
  organizationName,
  userEmail,
  activeAgentName,
  activeAgentModel,
  statusMessage,
}: HomePaneProps) {
  return (
    <Box flexDirection="column" flexGrow={1} paddingX={1} paddingTop={1}>
      <Banner
        terminalWidth={terminalWidth}
        signedIn={signedIn}
        organizationName={organizationName}
        userEmail={userEmail}
        activeAgentName={activeAgentName}
        activeAgentModel={activeAgentModel}
      />

      <Box marginTop={1}>
        <Text wrap="truncate" color={kippsColors.muted}>
          {signedIn ? (
            <>
              Type <Text color={kippsColors.accent}>/</Text> for commands ·{" "}
              <Text color={kippsColors.accent}>/agents</Text> to browse your org ·{" "}
              <Text color={kippsColors.accent}>/help</Text> for reference
            </>
          ) : (
            <>
              Type <Text color={kippsColors.accent}>/login</Text> to sign in ·{" "}
              <Text color={kippsColors.accent}>/help</Text> for command reference
            </>
          )}
        </Text>
      </Box>

      {statusMessage ? (
        <Box marginTop={1}>
          <Text color={kippsColors.accent}>● {statusMessage}</Text>
        </Box>
      ) : null}
    </Box>
  );
}
