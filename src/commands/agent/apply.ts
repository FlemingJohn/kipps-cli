import { readYamlFile } from "../../engine/load-resources.js";
import { applyAgent } from "../../kipps-client/kipps-client.js";
import { agentSchema } from "../../resources/agent-schema.js";
import { kippsColors } from "../../theme.js";
import { formatResultTable, paintText, writeTableLines } from "../terminal-box.js";

export function runAgentApplyCommand(argumentsList: string[], writeLine: (line: string) => void = console.log): void {
  const filePath = argumentsList[0] ?? "examples/repairo/agent.yaml";
  const parsed = agentSchema.parse(readYamlFile(filePath));
  const saved = applyAgent(parsed);
  const lines = formatResultTable([
    { field: "action", value: paintText("applied agent", kippsColors.success) },
    { field: "name", value: saved.name },
    { field: "model", value: saved.model },
  ]);
  writeTableLines(lines, writeLine);
}
