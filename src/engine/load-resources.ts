import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";
import { agentSchema, type AgentResource } from "../resources/agent-schema.js";
import { campaignSchema, type CampaignResource } from "../resources/campaign-schema.js";
import { functionSchema, type AgentFunctionResource } from "../resources/function-schema.js";
import { templateSchema, type TemplateResource } from "../resources/template-schema.js";

export interface LoadedResourceBundle {
  agent: AgentResource | null;
  functions: AgentFunctionResource[];
  templates: TemplateResource[];
  campaigns: CampaignResource[];
}

function isYamlFileName(fileName: string): boolean {
  return fileName.endsWith(".yaml") || fileName.endsWith(".yml");
}

export function readYamlFile(filePath: string): unknown {
  const rawText = readFileSync(filePath, "utf8");
  return parseYaml(rawText);
}

export function readYamlFolder(folderPath: string): unknown[] {
  if (!existsSync(folderPath)) {
    return [];
  }
  const entries = readdirSync(folderPath, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && isYamlFileName(entry.name))
    .sort((first, second) => first.name.localeCompare(second.name))
    .map((entry) => readYamlFile(join(folderPath, entry.name)));
}

export function loadResourceFolder(folderPath: string): LoadedResourceBundle {
  const agentPath = join(folderPath, "agent.yaml");
  const agent = existsSync(agentPath) ? agentSchema.parse(readYamlFile(agentPath)) : null;

  const functions = readYamlFolder(join(folderPath, "functions")).map((item) => functionSchema.parse(item));
  const templates = readYamlFolder(join(folderPath, "templates")).map((item) => templateSchema.parse(item));
  const campaigns = readYamlFolder(join(folderPath, "campaigns")).map((item) => campaignSchema.parse(item));

  return {
    agent,
    functions,
    templates,
    campaigns,
  };
}
