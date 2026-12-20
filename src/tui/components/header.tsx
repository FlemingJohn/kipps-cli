import { Box, Text } from "ink";
import { kippsColors } from "../../theme.js";

export type PaneName =
  | "home"
  | "agents"
  | "campaigns"
  | "contacts"
  | "traces"
  | "chat"
  | "templates"
  | "doctor"
  | "diff"
  | "apply"
  | "account"
  | "help";

export interface HeaderProps {
  signedIn: boolean;
  organizationName: string;
  userEmail: string;
  activePane: PaneName;
}

export function Header({ signedIn, organizationName, userEmail, activePane }: HeaderProps) {
  return (
    <Box
      justifyContent="space-between"
      paddingX={1}
      borderStyle="single"
      borderTop={false}
      borderLeft={false}
      borderRight={false}
      borderColor={kippsColors.border}
    >
      <Box gap={1}>
        <Text wrap="truncate" bold color={kippsColors.text}>
          kipps
        </Text>
        <Text color={kippsColors.accent}>●</Text>
        <Text wrap="truncate" color={kippsColors.muted}>
          /{activePane}
        </Text>
      </Box>
      <Text wrap="truncate" color={kippsColors.muted}>
        {signedIn ? `${organizationName} · ${userEmail}` : "not signed in"}
      </Text>
    </Box>
  );
}
