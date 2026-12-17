import { Box, Text } from "ink";

export interface KeybindingHint {
  key: string;
  action: string;
}

export interface KeybindingsFooterProps {
  hints: KeybindingHint[];
  statusMessage?: string;
}

export function KeybindingsFooter({ hints, statusMessage }: KeybindingsFooterProps) {
  return (
    <Box flexDirection="column" paddingX={1}>
      {statusMessage ? <Text color="#C47DFF">{statusMessage}</Text> : null}
      <Box gap={2} flexWrap="wrap">
        {hints.map((hint) => (
          <Text key={`${hint.key}-${hint.action}`}>
            <Text color="#F8FAFC">{hint.key}</Text> <Text color="gray">{hint.action}</Text>
          </Text>
        ))}
      </Box>
    </Box>
  );
}
