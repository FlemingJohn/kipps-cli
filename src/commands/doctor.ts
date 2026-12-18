import { listAgents, runDoctorChecks } from "../kipps-client/kipps-client.js";
import { kippsColors } from "../theme.js";
import { formatBorderedTable, paintText, writeTableLines } from "./terminal-box.js";

export function runDoctorCommand(writeLine: (line: string) => void = console.log): void {
  const primaryAgent = listAgents()[0];
  const checks = runDoctorChecks();
  writeLine(`${paintText("●", kippsColors.accent)} agent ${paintText(primaryAgent?.name ?? "Unknown", kippsColors.text)}`);

  const lines = formatBorderedTable(
    [
      { title: "CHECK", getValue: (check) => check.label },
      {
        title: "STATUS",
        getValue: (check) => (check.passed ? paintText("OK", kippsColors.success) : paintText("FAIL", kippsColors.danger)),
      },
      {
        title: "DETAIL",
        getValue: (check) => (check.passed ? check.detail : paintText(check.detail, kippsColors.warning)),
      },
    ],
    checks,
  );
  writeTableLines(lines, writeLine);

  const problemCount = checks.filter((check) => !check.passed).length;
  if (problemCount === 0) {
    writeLine(paintText("0 problems found.", kippsColors.success));
  } else {
    writeLine(paintText(`${problemCount} problem found: enable billing on the Gemini key, or switch the model.`, kippsColors.warning));
  }
}
