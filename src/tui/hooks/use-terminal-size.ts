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
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;

    function handleResize(): void {
      if (resizeTimer !== undefined) {
        clearTimeout(resizeTimer);
      }
      resizeTimer = setTimeout(() => {
        const nextColumns = stdout.columns ?? 100;
        const nextRows = stdout.rows ?? 30;
        if (onBeforeResizeRender) {
          onBeforeResizeRender();
        }
        stdout.write("\x1B[2J\x1B[H");
        setSize({ columns: nextColumns, rows: nextRows });
      }, 80);
    }

    stdout.on("resize", handleResize);
    return () => {
      if (resizeTimer !== undefined) {
        clearTimeout(resizeTimer);
      }
      stdout.off("resize", handleResize);
    };
  }, [stdout, onBeforeResizeRender]);

  return size;
}
