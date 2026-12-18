import { listTraces } from "../../kipps-client/kipps-client.js";
import { kippsColors } from "../../theme.js";
import { formatBorderedTable, paintStatus, paintText, writeTableLines } from "../terminal-box.js";

export function runTraceTailCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const filterName = argumentsList[0]?.toLowerCase() ?? "";
  const traces = listTraces().filter((entry) => {
    if (filterName.length === 0) {
      return true;
    }
    return entry.functionName.toLowerCase().includes(filterName) || entry.stepName.toLowerCase().includes(filterName);
  });

  const lines = formatBorderedTable(
    [
      { title: "TIME", getValue: (entry) => paintText(entry.timestamp, kippsColors.muted) },
      { title: "FUNCTION", getValue: (entry) => entry.functionName },
      { title: "STEP", getValue: (entry) => entry.stepName },
      { title: "SUMMARY", getValue: (entry) => paintText(entry.summary, kippsColors.muted) },
      { title: "DURATION", getValue: (entry) => paintText(`${entry.durationMilliseconds} ms`, kippsColors.accent) },
      { title: "STATUS", getValue: (entry) => paintStatus(entry.status) },
    ],
    traces,
  );
  writeTableLines(lines, writeLine);
}
