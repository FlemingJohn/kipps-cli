import chalk from "chalk";
import { getStatusColor, kippsColors } from "../theme.js";

export interface CliTableColumn<RowType> {
  title: string;
  getValue: (row: RowType) => string;
}

const namedColorPainters: Record<string, (text: string) => string> = {
  green: chalk.green,
  yellow: chalk.yellow,
  red: chalk.red,
  gray: chalk.gray,
};

export function paintText(text: string, color: string): string {
  if (color.startsWith("#")) {
    return chalk.hex(color)(text);
  }
  const painter = namedColorPainters[color];
  return painter ? painter(text) : chalk.white(text);
}

export function paintStatus(status: string): string {
  return paintText(status, getStatusColor(status));
}

export function measureVisibleLength(text: string): number {
  let length = 0;
  let index = 0;

  while (index < text.length) {
    if (text.charCodeAt(index) === 27 && text[index + 1] === "[") {
      index += 2;
      while (index < text.length && text[index] !== "m") {
        index += 1;
      }
      index += 1;
      continue;
    }
    length += 1;
    index += 1;
  }

  return length;
}

function padVisibleEnd(text: string, targetWidth: number): string {
  const missing = Math.max(0, targetWidth - measureVisibleLength(text));
  return `${text}${" ".repeat(missing)}`;
}

const borderPaint = chalk.hex(kippsColors.border);
const accentPaint = chalk.hex(kippsColors.accent).bold;

export function formatBorderedTable<RowType>(
  columns: Array<CliTableColumn<RowType>>,
  rows: RowType[],
): string[] {
  const widths = columns.map((column) => {
    const cellWidths = rows.map((row) => measureVisibleLength(column.getValue(row)));
    return Math.max(measureVisibleLength(column.title), ...cellWidths);
  });

  const horizontalSegments = widths.map((width) => "─".repeat(width + 2));
  const topBorder = borderPaint(`╭${horizontalSegments.join("┬")}╮`);
  const midBorder = borderPaint(`├${horizontalSegments.join("┼")}┤`);
  const bottomBorder = borderPaint(`╰${horizontalSegments.join("┴")}╯`);

  const headerCells = columns.map((column, index) =>
    accentPaint(padVisibleEnd(column.title, widths[index] ?? 0)),
  );
  const headerLine = `${borderPaint("│")} ${headerCells.join(` ${borderPaint("│")} `)} ${borderPaint("│")}`;

  const dataLines = rows.map((row) => {
    const cells = columns.map((column, index) =>
      padVisibleEnd(column.getValue(row), widths[index] ?? 0),
    );
    return `${borderPaint("│")} ${cells.join(` ${borderPaint("│")} `)} ${borderPaint("│")}`;
  });

  if (dataLines.length === 0) {
    const emptyWidth = widths.reduce((total, width) => total + width + 3, 0) - 3;
    const emptyLine = `${borderPaint("│")} ${padVisibleEnd(chalk.gray("No items found."), Math.max(10, emptyWidth))} ${borderPaint("│")}`;
    return [topBorder, headerLine, midBorder, emptyLine, bottomBorder];
  }

  return [topBorder, headerLine, midBorder, ...dataLines, bottomBorder];
}

export function formatResultTable(
  rows: Array<{ field: string; value: string }>,
): string[] {
  return formatBorderedTable(
    [
      { title: "FIELD", getValue: (row) => chalk.gray(row.field) },
      { title: "VALUE", getValue: (row) => row.value },
    ],
    rows,
  );
}

export function writeTableLines(lines: string[], writeLine: (line: string) => void): void {
  for (const line of lines) {
    writeLine(line);
  }
}
