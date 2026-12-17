import { Box, Text } from "ink";

export interface TableColumn<RowType> {
  key: string;
  title: string;
  width: number;
  getValue: (row: RowType) => string;
  getColor?: (row: RowType) => string | undefined;
}

export interface TableProps<RowType> {
  columns: Array<TableColumn<RowType>>;
  rows: RowType[];
  selectedIndex: number;
  emptyText?: string;
}

function fitTextToWidth(text: string, width: number): string {
  if (text.length >= width) {
    return `${text.slice(0, Math.max(1, width - 1))} `;
  }
  return text.padEnd(width, " ");
}

export function Table<RowType>({ columns, rows, selectedIndex, emptyText = "No items found." }: TableProps<RowType>) {
  if (rows.length === 0) {
    return (
      <Box paddingX={1} paddingY={1}>
        <Text color="gray">{emptyText}</Text>
      </Box>
    );
  }

  return (
    <Box flexDirection="column" paddingX={1}>
      <Box>
        <Text color="gray">{"  "}</Text>
        {columns.map((column) => (
          <Text key={column.key} bold color="gray">
            {fitTextToWidth(column.title, column.width)}
          </Text>
        ))}
      </Box>
      {rows.map((row, rowIndex) => {
        const isSelected = rowIndex === selectedIndex;
        return (
          <Box key={rowIndex}>
            <Text color={isSelected ? "#C47DFF" : "gray"}>{isSelected ? "▸ " : "  "}</Text>
            {columns.map((column) => {
              const value = column.getValue(row);
              const color = column.getColor ? column.getColor(row) : isSelected ? "#F8FAFC" : undefined;
              return (
                <Text key={column.key} bold={isSelected} color={color}>
                  {fitTextToWidth(value, column.width)}
                </Text>
              );
            })}
          </Box>
        );
      })}
    </Box>
  );
}
