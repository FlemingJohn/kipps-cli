import { Box, Text } from "ink";
import type { LoginSession } from "../../kipps-client/auth.js";
import { kippsColors } from "../../theme.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";
import { Table, type TableColumn } from "../components/table.js";

export interface AccountPaneProps {
  session: LoginSession;
  statusMessage?: string;
}

interface AccountRow {
  field: string;
  value: string;
  color?: string;
}

const accountColumns: Array<TableColumn<AccountRow>> = [
  { key: "field", title: "FIELD", getValue: (row) => row.field, getColor: () => kippsColors.muted },
  { key: "value", title: "VALUE", getValue: (row) => row.value, getColor: (row) => row.color },
];

export function AccountPane({ session, statusMessage }: AccountPaneProps) {
  const signedIn = session.email.length > 0;

  const rows: AccountRow[] = [
    {
      field: "status",
      value: signedIn ? "signed in" : "signed out",
      color: signedIn ? kippsColors.success : kippsColors.warning,
    },
    { field: "email", value: signedIn ? session.email : "none", color: kippsColors.text },
    { field: "organization", value: signedIn ? session.organizationName : "none", color: kippsColors.accent },
    {
      field: "dashboard token",
      value: session.accessToken.length > 0 ? "active (mock keychain)" : "not set",
      color: session.accessToken.length > 0 ? kippsColors.success : kippsColors.warning,
    },
    {
      field: "api key",
      value: session.apiKeyPresent ? "present" : "missing",
      color: session.apiKeyPresent ? kippsColors.success : kippsColors.warning,
    },
  ];

  return (
    <Box flexDirection="column" flexGrow={1} justifyContent="space-between">
      <Box flexDirection="column" paddingTop={1}>
        <Box paddingX={2}>
          <Text bold color={kippsColors.text}>
            <Text color={kippsColors.accent}>● </Text>
            Account & Auth
          </Text>
        </Box>

        <Table columns={accountColumns} rows={rows} selectable={false} />

        <Box flexDirection="column" paddingX={2} marginTop={1}>
          <Text bold color={kippsColors.text}>
            Access Tiers
          </Text>
          <Text wrap="truncate">
            <Text color={session.apiKeyPresent ? kippsColors.success : kippsColors.muted}>
              {session.apiKeyPresent ? "✓ " : "- "}
            </Text>
            <Text color={kippsColors.muted}>Tier 1 (Api-Key): contacts, campaigns, voicebots, read templates</Text>
          </Text>
          <Text wrap="truncate">
            <Text color={signedIn ? kippsColors.success : kippsColors.muted}>{signedIn ? "✓ " : "- "}</Text>
            <Text color={kippsColors.muted}>
              Tier 2 (Dashboard login): agents, functions, knowledge base, template sync
            </Text>
          </Text>
        </Box>
      </Box>

      <KeybindingsFooter
        statusMessage={statusMessage}
        hints={
          signedIn
            ? [
                { key: "/agents", action: "view org agents" },
                { key: "/logout", action: "sign out" },
                { key: "/doctor", action: "health check" },
              ]
            : [
                { key: "/login", action: "sign in to unlock org agents" },
                { key: "/help", action: "commands" },
              ]
        }
      />
    </Box>
  );
}
