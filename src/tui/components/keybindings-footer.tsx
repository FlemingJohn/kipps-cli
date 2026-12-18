import { Box, Text } from "ink";
import { kippsColors } from "../../theme.js";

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
      {statusMessage ? <Text color={kippsColors.accent}>{statusMessage}</Text> : null}
      <Box gap={2} flexWrap="wrap">
        {hints.map((hint) => (
          <Text key={`${hint.key}-${hint.action}`}>
            <Text color={kippsColors.text}>{hint.key}</Text> <Text color={kippsColors.muted}>{hint.action}</Text>
          </Text>
        ))}
      </Box>
    </Box>
  );
}
