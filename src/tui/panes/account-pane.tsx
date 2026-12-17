import { Box, Text } from "ink";
import type { LoginSession } from "../../kipps-client/auth.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";

export interface AccountPaneProps {
  session: LoginSession;
  statusMessage?: string;
}

export function AccountPane({ session, statusMessage }: AccountPaneProps) {
  const signedIn = session.email.length > 0;

  return (
    <Box flexDirection="column" flexGrow={1} justifyContent="space-between">
      <Box flexDirection="column" paddingX={1} paddingY={1}>
        <Box gap={2}>
          <Text bold color="#F8FAFC">
            <Text color="#C47DFF">● </Text>
            Account & Auth
          </Text>
          <Text bold color={signedIn ? "green" : "yellow"}>
            {signedIn ? "signed in" : "signed out"}
          </Text>
        </Box>

        <Box flexDirection="column" marginTop={1}>
          <Text>
            <Text color="gray">{"email           "}</Text>
            <Text color="#F8FAFC">{signedIn ? session.email : "none"}</Text>
          </Text>
          <Text>
            <Text color="gray">{"organization    "}</Text>
            <Text color="#F8FAFC">{signedIn ? session.organizationName : "none"}</Text>
          </Text>
          <Text>
            <Text color="gray">{"dashboard token "}</Text>
            <Text color={session.accessToken.length > 0 ? "green" : "yellow"}>
              {session.accessToken.length > 0 ? "active (mock keychain)" : "not set"}
            </Text>
          </Text>
          <Text>
            <Text color="gray">{"api key         "}</Text>
            <Text color={session.apiKeyPresent ? "green" : "yellow"}>
              {session.apiKeyPresent ? "present" : "missing"}
            </Text>
          </Text>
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
            Access Tiers
          </Text>
          <Text>
            <Text color={session.apiKeyPresent ? "green" : "gray"}>
              {session.apiKeyPresent ? "✓ " : "- "}
            </Text>
            <Text color="gray">Tier 1 (Api-Key): contacts, campaigns, voicebots, read templates</Text>
          </Text>
          <Text>
            <Text color={signedIn ? "green" : "gray"}>{signedIn ? "✓ " : "- "}</Text>
            <Text color="gray">Tier 2 (Dashboard login): agents, functions, knowledge base, template sync</Text>
          </Text>
        </Box>
      </Box>

      <KeybindingsFooter
        statusMessage={statusMessage}
        hints={[
          { key: "/login", action: "sign in" },
          { key: "/logout", action: "sign out" },
          { key: "/doctor", action: "health check" },
        ]}
      />
    </Box>
  );
}
