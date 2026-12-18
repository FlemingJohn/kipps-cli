import { Box, Text } from "ink";
import { listAgents, runDoctorChecks, type DoctorCheckItem } from "../../kipps-client/kipps-client.js";
import { kippsColors } from "../../theme.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";
import { Table, type TableColumn } from "../components/table.js";

const doctorColumns: Array<TableColumn<DoctorCheckItem>> = [
  { key: "label", title: "CHECK", getValue: (check) => check.label },
  {
    key: "status",
    title: "STATUS",
    getValue: (check) => (check.passed ? "OK" : "FAIL"),
    getColor: (check) => (check.passed ? kippsColors.success : kippsColors.danger),
  },
  {
    key: "detail",
    title: "DETAIL",
    getValue: (check) => check.detail,
    getColor: (check) => (check.passed ? kippsColors.text : kippsColors.warning),
  },
];

export function DoctorPane() {
  const primaryAgent = listAgents()[0];
  const checks = runDoctorChecks();
  const problemCount = checks.filter((check) => !check.passed).length;

  return (
    <Box flexDirection="column" flexGrow={1} justifyContent="space-between">
      <Box flexDirection="column" paddingTop={1}>
        <Box paddingX={2}>
          <Text bold color={kippsColors.text}>
            <Text color={kippsColors.accent}>● </Text>
            Doctor · {primaryAgent?.name ?? "Unknown"}
          </Text>
        </Box>

        <Table columns={doctorColumns} rows={checks} selectable={false} />

        <Box paddingX={2} marginTop={1}>
          <Text color={problemCount === 0 ? kippsColors.success : kippsColors.warning}>
            {problemCount === 0
              ? "0 problems found."
              : `! ${problemCount} problem found: enable billing on the Gemini key, or switch the model.`}
          </Text>
        </Box>
      </Box>

      <KeybindingsFooter
        hints={[
          { key: "/agents", action: "view agents" },
          { key: "/diff", action: "check diff" },
        ]}
      />
    </Box>
  );
}
