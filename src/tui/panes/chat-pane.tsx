import { Box, Text } from "ink";
import type { ChatTurn } from "../../kipps-client/kipps-client.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";

export interface ChatPaneProps {
  agentName: string;
  turns: ChatTurn[];
}

export function ChatPane({ agentName, turns }: ChatPaneProps) {
  return (
    <Box flexDirection="column" flexGrow={1} justifyContent="space-between">
      <Box flexDirection="column" paddingX={1} paddingY={1}>
        <Text color="gray">
          Chatting with <Text bold color="#F8FAFC">{agentName}</Text>
        </Text>
        <Box flexDirection="column" marginTop={1} gap={1}>
          {turns.length === 0 ? (
            <Text color="gray">Conversation cleared. Type a message below.</Text>
          ) : (
            turns.slice(-8).map((turn) => (
              <Box key={turn.id} flexDirection="column">
                {turn.sender === "customer" ? (
                  <Text>
                    <Text bold color="gray">
                      {"> "}
                    </Text>
                    <Text color="#F8FAFC">{turn.text}</Text>
                  </Text>
                ) : (
                  <Box flexDirection="column">
                    {turn.calledFunction ? (
                      <Text>
                        <Text color="#C47DFF">● </Text>
                        <Text bold color="#F8FAFC">
                          {turn.calledFunction}
                        </Text>
                      </Text>
                    ) : null}
                    {turn.traceSummary ? (
                      <Text color="gray">{"  "}└ {turn.traceSummary}</Text>
                    ) : null}
                    <Text>
                      <Text color="#C47DFF">● </Text>
                      <Text color="#F8FAFC">{turn.text}</Text>
                    </Text>
                  </Box>
                )}
              </Box>
            ))
          )}
        </Box>
      </Box>

      <KeybindingsFooter
        hints={[
          { key: "text", action: "send" },
          { key: "/traces", action: "inspect tool calls" },
          { key: "/clear", action: "clear" },
        ]}
      />
    </Box>
  );
}
