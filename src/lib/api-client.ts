const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export async function runAgent(query: string) {
  try {
    const res = await fetch(`${API_BASE}/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.detail || `Server responded with ${res.status}: ${res.statusText}`);
    }

    return res.json();
  } catch (err: any) {
    if (err.name === 'TypeError' && err.message === 'Failed to fetch') {
      throw new Error(`Cannot connect to Research Backend. Ensure it's running at ${API_BASE}`);
    }
    throw err;
  }
}

function formatAgentEvent(data: string): string | null {
  try {
    const event = JSON.parse(data);

    // LangGraph events are usually { node_name: { state_updates } }
    const nodeName = Object.keys(event)[0];
    const nodeData = event[nodeName];

    if (!nodeData) return null;

    // Prioritize showing the latest internal log if available
    if (nodeData.logs && nodeData.logs.length > 0) {
      return nodeData.logs[nodeData.logs.length - 1];
    }

    switch (nodeName) {
      case "researcher":
        return "Researcher Agent: Conducting deep web index analysis and kernel decomposition...";

      case "critic":
        return "Critic Agent: Auditing research integrity and cross-referencing institutional data...";

      case "writer":
        return "Writer Agent: Synthesizing verified intelligence into executive report format...";

      default:
        return `Orchestrator: Activating ${nodeName} subsystem...`;
    }
  } catch (e) {
    // Fallback for raw text
    return data.replace(/['"{}[\],]/g, ' ').trim();
  }
}

export function streamAgent(
  query: string,
  onMessage: (msg: string) => void
) {
  const url = `${API_BASE}/stream?query=${encodeURIComponent(query)}`;
  console.log("Connecting to stream:", url);

  const eventSource = new EventSource(url);

  // Listen for the custom "update" event sent by the backend
  eventSource.addEventListener("update", (event) => {
    console.log("Stream update:", event.data);
    const formatted = formatAgentEvent(event.data);
    if (formatted) onMessage(formatted);
  });

  // Fallback for standard message events
  eventSource.onmessage = (event) => {
    console.log("Stream message:", event.data);
    const formatted = formatAgentEvent(event.data);
    if (formatted) onMessage(formatted);
  };

  eventSource.onopen = () => {
    console.log("SSE Connection opened");
    onMessage("Connection established. Waiting for agent events...");
  };

  eventSource.onerror = (err) => {
    console.error("SSE Connection error:", err);
    eventSource.close();
  };

  return () => {
    console.log("Closing SSE connection");
    eventSource.close();
  };
}
