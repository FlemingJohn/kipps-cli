import { listAgents } from "../../kipps-client/kipps-client.js";
import { formatBorderedTable, paintStatus, writeTableLines } from "../terminal-box.js";

export function runAgentListCommand(writeLine: (line: string) => void = console.log): void {
  const agents = listAgents();
  const lines = formatBorderedTable(
    [
      { title: "NAME", getValue: (agent) => agent.name },
      { title: "TYPE", getValue: (agent) => agent.type },
      { title: "MODEL", getValue: (agent) => agent.model },
      { title: "AUTO-REPLY", getValue: (agent) => paintStatus(agent.autoReply ? "on" : "off") },
      { title: "FUNCTIONS", getValue: (agent) => String(agent.functions.length) },
    ],
    agents,
  );
  writeTableLines(lines, writeLine);
}
