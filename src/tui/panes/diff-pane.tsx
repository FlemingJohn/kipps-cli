import { Box, Text } from "ink";
import type { ResourceChange } from "../../engine/diff.js";
import { diffOperationStyleMap, kippsColors } from "../../theme.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";
import { Table, type TableColumn } from "../components/table.js";

export interface DiffPaneProps {
  changes: ResourceChange[];
  sourceLabel: string;
}

const diffColumns: Array<TableColumn<ResourceChange>> = [
  {
    key: "operation",
    title: "CHANGE",
    getValue: (change) => diffOperationStyleMap[change.operation].symbol,
    getColor: (change) => diffOperationStyleMap[change.operation].color,
  },
  { key: "kind", title: "TYPE", getValue: (change) => change.kind, getColor: () => kippsColors.muted },
  { key: "name", title: "NAME", getValue: (change) => change.name },
  {
    key: "summary",
    title: "DETAIL",
    getValue: (change) => change.summary,
    getColor: (change) => diffOperationStyleMap[change.operation].color,
  },
];

export function DiffPane({ changes, sourceLabel }: DiffPaneProps) {
  const createCount = changes.filter((change) => change.operation === "create").length;
  const updateCount = changes.filter((change) => change.operation === "update").length;
  const warningCount = changes.filter((change) => change.operation === "warning").length;

  return (
    <Box flexDirection="column" flexGrow={1} justifyContent="space-between">
      <Box flexDirection="column" paddingTop={1}>
        <Box paddingX={2}>
          <Text bold color={kippsColors.text}>
            <Text color={kippsColors.accent}>● </Text>
            Diff · {sourceLabel}
          </Text>
        </Box>

        <Table columns={diffColumns} rows={changes} selectable={false} />

        <Box paddingX={2} marginTop={1}>
          <Text color={kippsColors.muted}>
            summary: <Text color={kippsColors.success}>{createCount} to create</Text> ·{" "}
            <Text color={kippsColors.warning}>{updateCount} to update</Text> ·{" "}
            <Text color={kippsColors.accent}>{warningCount} warning(s)</Text>
          </Text>
        </Box>
      </Box>

      <KeybindingsFooter
        hints={[
          { key: "/apply", action: "apply these changes" },
          { key: "/agents", action: "inspect agents" },
        ]}
      />
    </Box>
  );
}
