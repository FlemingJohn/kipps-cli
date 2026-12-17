import { Box, Text } from "ink";
import type { ApplySummary } from "../../engine/apply.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";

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

export function ApplyPane({ summary, items, sourceLabel }: ApplyPaneProps) {
  return (
    <Box flexDirection="column" flexGrow={1} justifyContent="space-between">
      <Box flexDirection="column" paddingX={1} paddingY={1}>
        <Text bold color="#F8FAFC">
          <Text color="#C47DFF">● </Text>
          Apply · {sourceLabel}
        </Text>

        <Box flexDirection="column" marginTop={1}>
          {items.map((item) => (
            <Box key={`${item.kind}-${item.name}`}>
              <Text bold color="green">
                ✓{" "}
              </Text>
              <Text color="gray">{item.kind.padEnd(10, " ")}</Text>
              <Text bold color="#F8FAFC">
                {item.name.padEnd(28, " ")}
              </Text>
              <Text color="gray">{item.detail}</Text>
            </Box>
          ))}
        </Box>

        <Box
          marginTop={1}
          paddingTop={1}
          borderStyle="single"
          borderBottom={false}
          borderLeft={false}
          borderRight={false}
          borderColor="#4B5563"
        >
          <Text color="green">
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
