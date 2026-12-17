import { useEffect, useState } from "react";
import {
  createMockTraceEntry,
  listTraces,
  type TraceEntry,
} from "../../kipps-client/kipps-client.js";

export function useLiveTraces(streamEnabled: boolean) {
  const [traces, setTraces] = useState<TraceEntry[]>(() => [...listTraces()]);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!streamEnabled || paused) {
      return undefined;
    }
    let stepNumber = 0;
    const timer = setInterval(() => {
      createMockTraceEntry(stepNumber);
      stepNumber += 1;
      setTraces([...listTraces()]);
    }, 3500);
    return () => clearInterval(timer);
  }, [streamEnabled, paused]);

  function togglePaused(): void {
    setPaused((previous) => !previous);
  }

  function clearTraces(): void {
    setTraces([]);
  }

  function refreshTraces(): void {
    setTraces([...listTraces()]);
  }

  return {
    traces,
    paused,
    togglePaused,
    clearTraces,
    refreshTraces,
  };
}
