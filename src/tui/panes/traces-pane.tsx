import { Box, Text, useInput } from "ink";
import { useState } from "react";
import type { TraceEntry } from "../../kipps-client/kipps-client.js";
import { getStatusColor, kippsColors } from "../../theme.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";
import { Table, type TableColumn } from "../components/table.js";
import { useLiveTraces } from "../hooks/use-live-traces.js";

export interface TracesPaneProps {
  streamEnabled: boolean;
  promptEmpty: boolean;
}

const traceColumns: Array<TableColumn<TraceEntry>> = [
  { key: "time", title: "TIME", getValue: (entry) => entry.timestamp, getColor: () => kippsColors.muted },
  { key: "functionName", title: "FUNCTION", getValue: (entry) => entry.functionName },
  { key: "stepName", title: "STEP", getValue: (entry) => entry.stepName, getColor: () => kippsColors.muted },
  { key: "summary", title: "SUMMARY", getValue: (entry) => entry.summary, getColor: () => kippsColors.muted },
  {
    key: "duration",
    title: "DURATION",
    getValue: (entry) => `${entry.durationMilliseconds} ms`,
    getColor: () => kippsColors.accent,
  },
  {
    key: "status",
    title: "STATUS",
    getValue: (entry) => entry.status,
    getColor: (entry) => getStatusColor(entry.status),
  },
];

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
      <Box flexDirection="column" paddingTop={1}>
        <Box justifyContent="space-between" paddingX={2}>
          <Text bold color={kippsColors.text}>
            <Text color={kippsColors.accent}>● </Text>
            Traces · {paused ? "paused" : "live"}
          </Text>
          <Text color={kippsColors.muted}>{traces.length} events</Text>
        </Box>

        <Table columns={traceColumns} rows={visibleTraces} selectedIndex={safeIndex} emptyText="No trace events." />

        {expanded && selectedTrace ? (
          <Box flexDirection="column" paddingX={2} marginTop={1}>
            <Text bold color={kippsColors.accent}>
              Payload · {selectedTrace.functionName}.{selectedTrace.stepName}
            </Text>
            <Text color={kippsColors.text}>{JSON.stringify(selectedTrace.payload, null, 2)}</Text>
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
