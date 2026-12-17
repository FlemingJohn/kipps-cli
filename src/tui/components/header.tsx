import { Box, Text } from "ink";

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
  organizationName: string;
  userEmail: string;
  activePane: PaneName;
}

export function Header({ organizationName, userEmail, activePane }: HeaderProps) {
  return (
    <Box
      justifyContent="space-between"
      paddingX={1}
      borderStyle="single"
      borderTop={false}
      borderLeft={false}
      borderRight={false}
      borderColor="#4B5563"
    >
      <Box gap={1}>
        <Text bold color="#F8FAFC">
          kipps
        </Text>
        <Text color="#C47DFF">●</Text>
        <Text color="gray">/{activePane}</Text>
      </Box>
      <Text color="gray">
        {organizationName} · {userEmail}
      </Text>
    </Box>
  );
}
