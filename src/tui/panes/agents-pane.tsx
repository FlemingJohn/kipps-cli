import { Box, Text, useInput } from "ink";
import { useState } from "react";
import { listFunctions } from "../../kipps-client/kipps-client.js";
import type { AgentResource } from "../../resources/agent-schema.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";
import { Table, type TableColumn } from "../components/table.js";
import { useAgents } from "../hooks/use-agents.js";

export interface AgentsPaneProps {
  promptEmpty: boolean;
  onSelectAgentForChat: (agentName: string) => void;
  statusMessage?: string;
}

const agentColumns: Array<TableColumn<AgentResource>> = [
  { key: "name", title: "NAME", width: 25, getValue: (agent) => agent.name },
  { key: "type", title: "TYPE", width: 11, getValue: (agent) => agent.type },
  { key: "model", title: "MODEL", width: 18, getValue: (agent) => agent.model },
  {
    key: "autoReply",
    title: "AUTO-REPLY",
    width: 13,
    getValue: (agent) => (agent.autoReply ? "on" : "off"),
    getColor: (agent) => (agent.autoReply ? "green" : "yellow"),
  },
  {
    key: "functions",
    title: "FUNCTIONS",
    width: 10,
    getValue: (agent) => String(agent.functions.length),
  },
];

export function AgentsPane({ promptEmpty, onSelectAgentForChat, statusMessage }: AgentsPaneProps) {
  const { agents, selectedIndex, setSelectedIndex, selectedAgent } = useAgents();
  const [localNotice, setLocalNotice] = useState<string | undefined>(undefined);
  const availableFunctions = listFunctions();

  useInput(
    (_input, key) => {
      if (key.upArrow) {
        setSelectedIndex(Math.max(0, selectedIndex - 1));
      } else if (key.downArrow) {
        setSelectedIndex(Math.min(Math.max(0, agents.length - 1), selectedIndex + 1));
      } else if (key.return && selectedAgent) {
        setLocalNotice(`Switched active agent to ${selectedAgent.name}`);
        onSelectAgentForChat(selectedAgent.name);
      }
    },
    { isActive: promptEmpty },
  );

  const primaryFunction = selectedAgent
    ? availableFunctions.find((item) => selectedAgent.functions.includes(item.name))
    : undefined;

  return (
    <Box flexDirection="column" flexGrow={1} justifyContent="space-between">
      <Box flexDirection="column">
        <Box paddingY={1}>
          <Table columns={agentColumns} rows={agents} selectedIndex={selectedIndex} emptyText="No agents found." />
        </Box>

        <Box
          flexDirection="column"
          paddingX={1}
          paddingY={1}
          borderStyle="single"
          borderBottom={false}
          borderLeft={false}
          borderRight={false}
          borderColor="#4B5563"
        >
          {selectedAgent ? (
            <>
              <Text bold color="#F8FAFC">
                <Text color="#C47DFF">● </Text>
                {selectedAgent.name}
              </Text>
              <Text color="gray">
                knowledge base: {selectedAgent.knowledgeBaseFiles.join(", ")} · languages:{" "}
                {selectedAgent.languages.join(", ")}
              </Text>
              <Text color="gray">functions: {selectedAgent.functions.join(" · ")}</Text>
              {primaryFunction ? (
                <Text color="gray">
                  endpoint: {primaryFunction.method} {primaryFunction.url}
                </Text>
              ) : null}
            </>
          ) : (
            <Text color="gray">Select an agent to inspect details.</Text>
          )}
        </Box>
      </Box>

      <KeybindingsFooter
        statusMessage={statusMessage ?? localNotice}
        hints={[
          { key: "↑↓", action: "move" },
          { key: "⏎", action: "chat with agent" },
          { key: "/diff", action: "diff" },
          { key: "/apply", action: "apply" },
        ]}
      />
    </Box>
  );
}
