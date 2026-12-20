import { Box, Text, useStdout } from "ink";
import { kippsColors } from "../../theme.js";

export interface TableColumn<RowType> {
  key: string;
  title: string;
  width?: number;
  getValue: (row: RowType) => string;
  getColor?: (row: RowType) => string | undefined;
}

export interface TableProps<RowType> {
  columns: Array<TableColumn<RowType>>;
  rows: RowType[];
  selectedIndex?: number;
  selectable?: boolean;
  emptyText?: string;
}

function fitCellText(text: string, width: number): string {
  if (text.length > width) {
    return `${text.slice(0, Math.max(1, width - 1))}…`;
  }
  return text.padEnd(width, " ");
}

function clampColumnWidths(naturalWidths: number[], maximumTotalWidth: number): number[] {
  const widths = [...naturalWidths];
  const borderOverhead = widths.length * 3 + 1;
  const availableCellSpace = Math.max(widths.length * 3, maximumTotalWidth - borderOverhead);

  let totalCellWidth = widths.reduce((sum, width) => sum + width, 0);
  while (totalCellWidth > availableCellSpace) {
    let widestIndex = 0;
    for (let index = 1; index < widths.length; index += 1) {
      if ((widths[index] ?? 0) > (widths[widestIndex] ?? 0)) {
        widestIndex = index;
      }
    }
    if ((widths[widestIndex] ?? 0) <= 3) {
      break;
    }
    widths[widestIndex] = (widths[widestIndex] ?? 3) - 1;
    totalCellWidth -= 1;
  }

  return widths;
}

export function Table<RowType>({
  columns,
  rows,
  selectedIndex = 0,
  selectable = true,
  emptyText = "No items found.",
}: TableProps<RowType>) {
  const { stdout } = useStdout();
  const maximumTableWidth = Math.max(28, (stdout.columns ?? 100) - 6);
  const maximumVisibleRows = Math.max(3, (stdout.rows ?? 30) - 16);

  if (rows.length === 0) {
    return (
      <Box paddingX={1} paddingY={1}>
        <Text wrap="truncate" color={kippsColors.muted}>
          {emptyText}
        </Text>
      </Box>
    );
  }

  const windowStart = Math.max(
    0,
    Math.min(selectedIndex - Math.floor(maximumVisibleRows / 2), rows.length - maximumVisibleRows),
  );
  const visibleRows = rows.slice(windowStart, windowStart + maximumVisibleRows);

  const naturalWidths = columns.map((column, columnIndex) => {
    const prefixWidth = selectable && columnIndex === 0 ? 2 : 0;
    const longestCell = rows.reduce((best, row) => Math.max(best, column.getValue(row).length), 0);
    const naturalWidth = Math.max(column.title.length, longestCell) + prefixWidth;
    if (column.width !== undefined) {
      return Math.min(column.width + prefixWidth, naturalWidth);
    }
    return naturalWidth;
  });

  const columnWidths = clampColumnWidths(naturalWidths, maximumTableWidth);
  const segments = columnWidths.map((width) => "─".repeat(width + 2));
  const topBorder = `╭${segments.join("┬")}╮`;
  const midBorder = `├${segments.join("┼")}┤`;
  const bottomBorder = `╰${segments.join("┴")}╯`;

  return (
    <Box flexDirection="column" paddingX={1}>
      <Text wrap="truncate" color={kippsColors.border}>
        {topBorder}
      </Text>
      <Box>
        <Text color={kippsColors.border}>│ </Text>
        {columns.map((column, columnIndex) => {
          const prefix = selectable && columnIndex === 0 ? "  " : "";
          const headerText = fitCellText(`${prefix}${column.title}`, columnWidths[columnIndex] ?? 0);
          return (
            <Box key={column.key}>
              <Text wrap="truncate" bold color={kippsColors.accent}>
                {headerText}
              </Text>
              <Text color={kippsColors.border}> │ </Text>
            </Box>
          );
        })}
      </Box>
      <Text wrap="truncate" color={kippsColors.border}>
        {midBorder}
      </Text>
      {visibleRows.map((row, offset) => {
        const rowIndex = windowStart + offset;
        const isSelected = selectable && rowIndex === selectedIndex;
        return (
          <Box key={rowIndex}>
            <Text color={kippsColors.border}>│ </Text>
            {columns.map((column, columnIndex) => {
              const rawValue = column.getValue(row);
              const cellWidth = columnWidths[columnIndex] ?? 0;
              const color = column.getColor ? column.getColor(row) : isSelected ? kippsColors.text : undefined;

              if (selectable && columnIndex === 0) {
                const textSlot = fitCellText(rawValue, Math.max(1, cellWidth - 2));
                return (
                  <Box key={column.key}>
                    <Text color={isSelected ? kippsColors.accent : kippsColors.muted}>
                      {isSelected ? "▸ " : "  "}
                    </Text>
                    <Text wrap="truncate" bold={isSelected} color={color}>
                      {textSlot}
                    </Text>
                    <Text color={kippsColors.border}> │ </Text>
                  </Box>
                );
              }

              return (
                <Box key={column.key}>
                  <Text wrap="truncate" bold={isSelected} color={color}>
                    {fitCellText(rawValue, cellWidth)}
                  </Text>
                  <Text color={kippsColors.border}> │ </Text>
                </Box>
              );
            })}
          </Box>
        );
      })}
      <Text wrap="truncate" color={kippsColors.border}>
        {bottomBorder}
      </Text>
      {rows.length > maximumVisibleRows ? (
        <Text wrap="truncate" color={kippsColors.muted}>
          {" "}
          showing {windowStart + 1}-{windowStart + visibleRows.length} of {rows.length}
        </Text>
      ) : null}
    </Box>
  );
}
