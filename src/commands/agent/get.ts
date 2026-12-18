import { getAgentByIdentifier } from "../../kipps-client/kipps-client.js";
import { formatResultTable, paintStatus, writeTableLines } from "../terminal-box.js";

export function runAgentGetCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const identifier = argumentsList[0];
  if (!identifier) {
    throw new Error("Usage: kipps agent get <id-or-name>");
  }
  const agent = getAgentByIdentifier(identifier);
  if (agent === undefined) {
    throw new Error(`Agent not found: ${identifier}`);
  }

  const lines = formatResultTable([
    { field: "name", value: agent.name },
    { field: "id", value: agent.id ?? "none" },
    { field: "type", value: agent.type },
    { field: "model", value: agent.model },
    { field: "auto-reply", value: paintStatus(agent.autoReply ? "on" : "off") },
    { field: "languages", value: agent.languages.join(", ") },
    { field: "functions", value: agent.functions.join(", ") },
    { field: "knowledge base", value: agent.knowledgeBaseFiles.join(", ") },
  ]);
  writeTableLines(lines, writeLine);
}
