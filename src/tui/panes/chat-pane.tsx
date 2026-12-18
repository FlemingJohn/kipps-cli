import { Box, Text } from "ink";
import type { ChatTurn } from "../../kipps-client/kipps-client.js";
import { kippsColors } from "../../theme.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";

export interface ChatPaneProps {
  agentName: string;
  turns: ChatTurn[];
}

export function ChatPane({ agentName, turns }: ChatPaneProps) {
  return (
    <Box flexDirection="column" flexGrow={1} justifyContent="space-between">
      <Box flexDirection="column" paddingX={2} paddingY={1}>
        <Text color={kippsColors.muted}>
          <Text color={kippsColors.accent}>● </Text>
          Chatting with <Text bold color={kippsColors.text}>{agentName}</Text>
        </Text>
        <Box flexDirection="column" marginTop={1} gap={1}>
          {turns.length === 0 ? (
            <Text color={kippsColors.muted}>Conversation cleared. Type a message below.</Text>
          ) : (
            turns.slice(-8).map((turn) => (
              <Box key={turn.id} flexDirection="column">
                {turn.sender === "customer" ? (
                  <Text>
                    <Text bold color={kippsColors.muted}>
                      {"> "}
                    </Text>
                    <Text color={kippsColors.text}>{turn.text}</Text>
                  </Text>
                ) : (
                  <Box flexDirection="column">
                    {turn.calledFunction ? (
                      <Text>
                        <Text color={kippsColors.accent}>● </Text>
                        <Text bold color={kippsColors.text}>
                          {turn.calledFunction}
                        </Text>
                      </Text>
                    ) : null}
                    {turn.traceSummary ? (
                      <Text color={kippsColors.muted}>{"  "}└ {turn.traceSummary}</Text>
                    ) : null}
                    <Text>
                      <Text color={kippsColors.accent}>● </Text>
                      <Text color={kippsColors.text}>{turn.text}</Text>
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
