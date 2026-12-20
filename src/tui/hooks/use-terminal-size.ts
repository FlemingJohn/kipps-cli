import { useStdout } from "ink";
import { useEffect, useState } from "react";

export interface TerminalSize {
  columns: number;
  rows: number;
}

export function useTerminalSize(onBeforeResizeRender?: () => void): TerminalSize {
  const { stdout } = useStdout();
  const [size, setSize] = useState<TerminalSize>({
    columns: stdout.columns ?? 100,
    rows: stdout.rows ?? 30,
  });

  useEffect(() => {
    function handleResize(): void {
      const nextColumns = stdout.columns ?? 100;
      const nextRows = stdout.rows ?? 30;
      if (onBeforeResizeRender) {
        onBeforeResizeRender();
      }
      setSize((previous) => {
        if (previous.columns === nextColumns && previous.rows === nextRows) {
          return previous;
        }
        return { columns: nextColumns, rows: nextRows };
      });
    }

    stdout.on("resize", handleResize);
    return () => {
      stdout.off("resize", handleResize);
    };
  }, [stdout, onBeforeResizeRender]);

  return size;
}
