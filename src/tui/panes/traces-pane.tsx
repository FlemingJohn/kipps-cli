import { Box, Text, useInput } from "ink";
import { useState } from "react";
import { KeybindingsFooter } from "../components/keybindings-footer.js";
import { useLiveTraces } from "../hooks/use-live-traces.js";

export interface TracesPaneProps {
  streamEnabled: boolean;
  promptEmpty: boolean;
}

export function TracesPane({ streamEnabled, promptEmpty }: TracesPaneProps) {
  const { traces, paused } = useLiveTraces(streamEnabled);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);

  const visibleTraces = traces.slice(-10);
  const safeIndex = Math.min(selectedIndex, Math.max(0, visibleTraces.length - 1));
  const selectedTrace = visibleTraces[safeIndex];

  useInput(
    (_input, key) => {
      if (key.upArrow) {
        setSelectedIndex(Math.max(0, safeIndex - 1));
      } else if (key.downArrow) {
        setSelectedIndex(Math.min(Math.max(0, visibleTraces.length - 1), safeIndex + 1));
      } else if (key.return) {
        setExpanded((previous) => !previous);
      }
    },
    { isActive: promptEmpty },
  );

  return (
    <Box flexDirection="column" flexGrow={1} justifyContent="space-between">
      <Box flexDirection="column" paddingX={1} paddingY={1}>
        <Box justifyContent="space-between">
          <Text bold color="#F8FAFC">
            <Text color="#C47DFF">● </Text>
            Traces · {paused ? "paused" : "live"}
          </Text>
          <Text color="gray">{traces.length} events</Text>
        </Box>

        <Box flexDirection="column" marginTop={1}>
          {visibleTraces.length === 0 ? (
            <Text color="gray">No trace events.</Text>
          ) : (
            visibleTraces.map((entry, index) => {
              const isSelected = index === safeIndex;
              const statusColor = entry.status === "ok" ? "green" : entry.status === "escalated" ? "yellow" : "red";
              return (
                <Box key={entry.id}>
                  <Text color={isSelected ? "#C47DFF" : "gray"}>{isSelected ? "▸ " : "  "}</Text>
                  <Text color="gray">{entry.timestamp.padEnd(10, " ")}</Text>
                  <Text bold={isSelected} color="#F8FAFC">
                    {entry.functionName.padEnd(23, " ")}
                  </Text>
                  <Text color="gray">{entry.stepName.padEnd(18, " ")}</Text>
                  <Text color="gray">{entry.summary.padEnd(26, " ")}</Text>
                  <Text color="#C47DFF">{`${entry.durationMilliseconds} ms`.padStart(7, " ")} </Text>
                  <Text color={statusColor}>{entry.status}</Text>
                </Box>
              );
            })
          )}
        </Box>

        {expanded && selectedTrace ? (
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
            <Text bold color="#C47DFF">
              Payload · {selectedTrace.functionName}.{selectedTrace.stepName}
            </Text>
            <Text color="#F8FAFC">{JSON.stringify(selectedTrace.payload, null, 2)}</Text>
          </Box>
        ) : null}
      </Box>

      <KeybindingsFooter
        hints={[
          { key: "↑↓", action: "move" },
          { key: "⏎", action: "expand payload" },
        ]}
      />
    </Box>
  );
}
