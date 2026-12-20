import { Box, Text, useInput } from "ink";
import { useState } from "react";
import { listFunctions } from "../../kipps-client/kipps-client.js";
import type { AgentResource } from "../../resources/agent-schema.js";
import { getStatusColor, kippsColors } from "../../theme.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";
import { Table, type TableColumn } from "../components/table.js";
import { useAgents } from "../hooks/use-agents.js";

export interface AgentsPaneProps {
  promptEmpty: boolean;
  onSelectAgentForChat: (agentName: string) => void;
  statusMessage?: string;
}

const agentColumns: Array<TableColumn<AgentResource>> = [
  { key: "name", title: "NAME", getValue: (agent) => agent.name },
  { key: "type", title: "TYPE", getValue: (agent) => agent.type },
  { key: "model", title: "MODEL", getValue: (agent) => agent.model },
  {
    key: "autoReply",
    title: "AUTO-REPLY",
    getValue: (agent) => (agent.autoReply ? "on" : "off"),
    getColor: (agent) => getStatusColor(agent.autoReply ? "on" : "off"),
  },
  {
    key: "functions",
    title: "FUNCTIONS",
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
      <Box flexDirection="column" paddingTop={1}>
        <Table columns={agentColumns} rows={agents} selectedIndex={selectedIndex} emptyText="No agents found." />

        {selectedAgent ? (
          <Box flexDirection="column" paddingX={2} marginTop={1}>
            <Text wrap="truncate" color={kippsColors.muted}>
              <Text color={kippsColors.accent}>● </Text>
              <Text bold color={kippsColors.text}>
                {selectedAgent.name}
              </Text>
            </Text>
            <Text wrap="truncate" color={kippsColors.muted}>
              {"  knowledge base  "}
              <Text color={kippsColors.text}>{selectedAgent.knowledgeBaseFiles.join(", ")}</Text>
            </Text>
            <Text wrap="truncate" color={kippsColors.muted}>
              {"  languages       "}
              <Text color={kippsColors.text}>{selectedAgent.languages.join(", ")}</Text>
            </Text>
            <Text wrap="truncate" color={kippsColors.muted}>
              {"  functions       "}
              <Text color={kippsColors.text}>{selectedAgent.functions.join(", ")}</Text>
            </Text>
            {primaryFunction ? (
              <Text wrap="truncate" color={kippsColors.muted}>
                {"  endpoint        "}
                <Text color={kippsColors.text}>
                  {primaryFunction.method} {primaryFunction.url}
                </Text>
              </Text>
            ) : null}
          </Box>
        ) : null}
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
