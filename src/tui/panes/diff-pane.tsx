import { Box, Text } from "ink";
import type { ResourceChange } from "../../engine/diff.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";

export interface DiffPaneProps {
  changes: ResourceChange[];
  sourceLabel: string;
}

function getSymbolForOperation(operation: ResourceChange["operation"]): { symbol: string; color: string } {
  if (operation === "create") {
    return { symbol: "+", color: "green" };
  }
  if (operation === "update") {
    return { symbol: "~", color: "yellow" };
  }
  if (operation === "warning") {
    return { symbol: "!", color: "#C47DFF" };
  }
  return { symbol: "=", color: "gray" };
}

export function DiffPane({ changes, sourceLabel }: DiffPaneProps) {
  const createCount = changes.filter((change) => change.operation === "create").length;
  const updateCount = changes.filter((change) => change.operation === "update").length;
  const warningCount = changes.filter((change) => change.operation === "warning").length;

  return (
    <Box flexDirection="column" flexGrow={1} justifyContent="space-between">
      <Box flexDirection="column" paddingX={1} paddingY={1}>
        <Text bold color="#F8FAFC">
          <Text color="#C47DFF">● </Text>
          Diff · {sourceLabel}
        </Text>

        <Box flexDirection="column" marginTop={1}>
          {changes.map((change) => {
            const indicator = getSymbolForOperation(change.operation);
            return (
              <Box key={`${change.kind}-${change.name}`}>
                <Text bold color={indicator.color}>
                  {indicator.symbol}{" "}
                </Text>
                <Text color="gray">{change.kind.padEnd(10, " ")}</Text>
                <Text bold color="#F8FAFC">
                  {change.name.padEnd(28, " ")}
                </Text>
                <Text color={indicator.color}>{change.summary}</Text>
              </Box>
            );
          })}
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
          <Text color="gray">
            summary: <Text color="green">{createCount} to create</Text> ·{" "}
            <Text color="yellow">{updateCount} to update</Text> ·{" "}
            <Text color="#C47DFF">{warningCount} warning(s)</Text>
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
