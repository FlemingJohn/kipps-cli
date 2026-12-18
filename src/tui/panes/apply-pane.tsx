import { Box, Text } from "ink";
import type { ApplySummary } from "../../engine/apply.js";
import { kippsColors } from "../../theme.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";
import { Table, type TableColumn } from "../components/table.js";

export interface AppliedResourceLine {
  kind: string;
  name: string;
  detail: string;
}

export interface ApplyPaneProps {
  summary: ApplySummary;
  items: AppliedResourceLine[];
  sourceLabel: string;
}

const applyColumns: Array<TableColumn<AppliedResourceLine>> = [
  { key: "status", title: "STATUS", getValue: () => "✓", getColor: () => kippsColors.success },
  { key: "kind", title: "TYPE", getValue: (item) => item.kind, getColor: () => kippsColors.muted },
  { key: "name", title: "NAME", getValue: (item) => item.name },
  { key: "detail", title: "DETAIL", getValue: (item) => item.detail, getColor: () => kippsColors.muted },
];

export function ApplyPane({ summary, items, sourceLabel }: ApplyPaneProps) {
  return (
    <Box flexDirection="column" flexGrow={1} justifyContent="space-between">
      <Box flexDirection="column" paddingTop={1}>
        <Box paddingX={2}>
          <Text bold color={kippsColors.text}>
            <Text color={kippsColors.accent}>● </Text>
            Apply · {sourceLabel}
          </Text>
        </Box>

        <Table columns={applyColumns} rows={items} selectable={false} />

        <Box paddingX={2} marginTop={1}>
          <Text color={kippsColors.success}>
            applied {summary.appliedAgents} agent, {summary.appliedFunctions} functions, {summary.appliedTemplates}{" "}
            templates, {summary.appliedCampaigns} campaigns
          </Text>
        </Box>
      </Box>

      <KeybindingsFooter
        hints={[
          { key: "/agents", action: "view agents" },
          { key: "/diff", action: "re-check diff" },
        ]}
      />
    </Box>
  );
}
