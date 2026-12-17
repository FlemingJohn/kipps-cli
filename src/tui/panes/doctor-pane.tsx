import { Box, Text } from "ink";
import { listAgents, runDoctorChecks } from "../../kipps-client/kipps-client.js";

export function DoctorPane() {
  const primaryAgent = listAgents()[0];
  const checks = runDoctorChecks();
  const problemCount = checks.filter((check) => !check.passed).length;

  return (
    <Box flexDirection="column" flexGrow={1} paddingX={1} paddingY={1}>
      <Text bold color="#F8FAFC">
        Doctor · {primaryAgent?.name ?? "Unknown"}
      </Text>
      <Box flexDirection="column" marginTop={1}>
        {checks.map((check) => (
          <Box key={check.label}>
            <Text color="#C47DFF">● </Text>
            <Text color="gray">{check.label.padEnd(18, ".")} </Text>
            <Text bold color={check.passed ? "green" : "red"}>
              {check.passed ? "OK    " : "FAIL  "}
            </Text>
            <Text color={check.passed ? "#F8FAFC" : "yellow"}>{check.detail}</Text>
          </Box>
        ))}
      </Box>
      <Box marginTop={1}>
        <Text color={problemCount === 0 ? "green" : "yellow"}>
          {problemCount === 0
            ? "0 problems found."
            : `${problemCount} problem found: enable billing on the Gemini key, or switch the model.`}
        </Text>
      </Box>
    </Box>
  );
}
