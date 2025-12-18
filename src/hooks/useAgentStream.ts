import { useEffect, useState } from "react";
import { streamAgent } from "@/lib/api-client";

export function useAgentStream(query: string | null) {
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    if (!query) return;

    setLogs([]); // Clear logs only when a new real query starts
    const stop = streamAgent(query, (msg) => {
      setLogs((prev) => [...prev, msg]);
    });

    return () => stop();
  }, [query]);

  return logs;
}
