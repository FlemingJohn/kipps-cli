import { useStdout } from "ink";
import { useEffect, useState } from "react";

export interface TerminalSize {
  columns: number;
  rows: number;
}

export function useTerminalSize(): TerminalSize {
  const { stdout } = useStdout();
  const [size, setSize] = useState<TerminalSize>({
    columns: stdout.columns ?? 100,
    rows: stdout.rows ?? 30,
  });

  useEffect(() => {
    function handleResize(): void {
      const nextColumns = stdout.columns ?? 100;
      const nextRows = stdout.rows ?? 30;
      stdout.write("\x1B[2J\x1B[H");
      setSize({ columns: nextColumns, rows: nextRows });
    }

    stdout.on("resize", handleResize);
    return () => {
      stdout.off("resize", handleResize);
    };
  }, [stdout]);

  return size;
}
