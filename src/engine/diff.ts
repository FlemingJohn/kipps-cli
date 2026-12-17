import {
  listAgents,
  listCampaigns,
  listFunctions,
  listTemplates,
} from "../kipps-client/kipps-client.js";
import type { LoadedResourceBundle } from "./load-resources.js";

export type ChangeOperation = "create" | "update" | "unchanged" | "warning";

export interface ResourceChange {
  operation: ChangeOperation;
  kind: "agent" | "function" | "template" | "campaign";
  name: string;
  summary: string;
}

function diffAgent(bundle: LoadedResourceBundle): ResourceChange[] {
  if (bundle.agent === null) {
    return [];
  }
  const desired = bundle.agent;
  const existing = listAgents().find((item) => item.name === desired.name);
  if (existing === undefined) {
    return [
      {
        operation: "create",
        kind: "agent",
        name: desired.name,
        summary: `new ${desired.type} agent (${desired.model})`,
      },
    ];
  }

  const differences: string[] = [];
  if (existing.model !== desired.model) {
    differences.push(`model ${existing.model} -> ${desired.model}`);
  }
  if (existing.autoReply !== desired.autoReply) {
    differences.push(`auto-reply ${existing.autoReply} -> ${desired.autoReply}`);
  }
  if (existing.functions.join(",") !== desired.functions.join(",")) {
    differences.push(`functions ${existing.functions.length} -> ${desired.functions.length}`);
  }

  if (differences.length === 0) {
    return [{ operation: "unchanged", kind: "agent", name: desired.name, summary: "unchanged" }];
  }

  return [
    {
      operation: "update",
      kind: "agent",
      name: desired.name,
      summary: differences.join(", "),
    },
  ];
}

function diffFunctions(bundle: LoadedResourceBundle): ResourceChange[] {
  const existingFunctions = listFunctions();
  return bundle.functions.map((desired) => {
    const existing = existingFunctions.find((item) => item.name === desired.name);
    if (existing === undefined) {
      return { operation: "create", kind: "function", name: desired.name, summary: "new" };
    }
    if (existing.url !== desired.url || existing.method !== desired.method) {
      return { operation: "update", kind: "function", name: desired.name, summary: `${existing.method} -> ${desired.method}` };
    }
    return { operation: "unchanged", kind: "function", name: desired.name, summary: "unchanged" };
  });
}

function diffTemplates(bundle: LoadedResourceBundle): ResourceChange[] {
  const existingTemplates = listTemplates();
  return bundle.templates.map((desired) => {
    const existing = existingTemplates.find((item) => item.name === desired.name);
    if (existing === undefined) {
      return { operation: "create", kind: "template", name: desired.name, summary: "new" };
    }
    if (existing.status === "pending") {
      return { operation: "warning", kind: "template", name: desired.name, summary: "pending Meta approval" };
    }
    if (existing.body.trim() !== desired.body.trim()) {
      return { operation: "update", kind: "template", name: desired.name, summary: "body updated" };
    }
    return { operation: "unchanged", kind: "template", name: desired.name, summary: "unchanged" };
  });
}

function diffCampaigns(bundle: LoadedResourceBundle): ResourceChange[] {
  const existingCampaigns = listCampaigns();
  return bundle.campaigns.map((desired) => {
    const existing = existingCampaigns.find((item) => item.name === desired.name || item.uuid === desired.uuid);
    if (existing === undefined) {
      return { operation: "create", kind: "campaign", name: desired.name, summary: "new" };
    }
    if (existing.nodes.length !== desired.nodes.length || existing.edges.length !== desired.edges.length) {
      return { operation: "update", kind: "campaign", name: desired.name, summary: "workflow updated" };
    }
    return { operation: "unchanged", kind: "campaign", name: desired.name, summary: "unchanged" };
  });
}

export function diffResourceBundle(bundle: LoadedResourceBundle): ResourceChange[] {
  return [
    ...diffAgent(bundle),
    ...diffFunctions(bundle),
    ...diffTemplates(bundle),
    ...diffCampaigns(bundle),
  ];
}
