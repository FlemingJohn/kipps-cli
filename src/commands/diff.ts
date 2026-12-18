import { diffResourceBundle } from "../engine/diff.js";
import { loadResourceFolder } from "../engine/load-resources.js";
import { diffOperationStyleMap, kippsColors } from "../theme.js";
import { formatBorderedTable, paintText, writeTableLines } from "./terminal-box.js";

export function runDiffCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const folderPath = argumentsList[0] ?? "examples/repairo";
  const bundle = loadResourceFolder(folderPath);
  const changes = diffResourceBundle(bundle);

  const lines = formatBorderedTable(
    [
      {
        title: "CHANGE",
        getValue: (change) => {
          const style = diffOperationStyleMap[change.operation];
          return paintText(style.symbol, style.color);
        },
      },
      { title: "TYPE", getValue: (change) => paintText(change.kind, kippsColors.muted) },
      { title: "NAME", getValue: (change) => change.name },
      {
        title: "DETAIL",
        getValue: (change) => paintText(change.summary, diffOperationStyleMap[change.operation].color),
      },
    ],
    changes,
  );
  writeTableLines(lines, writeLine);
}
