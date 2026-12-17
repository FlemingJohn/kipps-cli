import { useState } from "react";
import { listAgents } from "../../kipps-client/kipps-client.js";
import type { AgentResource } from "../../resources/agent-schema.js";

export function useAgents() {
  const [agents, setAgents] = useState<AgentResource[]>(() => [...listAgents()]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [filterText, setFilterText] = useState("");

  const filteredAgents = agents.filter((agent) => {
    const query = filterText.trim().toLowerCase();
    if (query.length === 0) {
      return true;
    }
    return (
      agent.name.toLowerCase().includes(query) ||
      agent.type.toLowerCase().includes(query) ||
      agent.model.toLowerCase().includes(query)
    );
  });

  const safeIndex = Math.min(selectedIndex, Math.max(0, filteredAgents.length - 1));
  const selectedAgent = filteredAgents[safeIndex];

  function refreshAgents(): void {
    setAgents([...listAgents()]);
  }

  return {
    agents: filteredAgents,
    selectedIndex: safeIndex,
    setSelectedIndex,
    selectedAgent,
    filterText,
    setFilterText,
    refreshAgents,
  };
}
