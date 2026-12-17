import {
  applyAgent,
  applyAgentFunction,
  applyCampaign,
  applyTemplate,
} from "../kipps-client/kipps-client.js";
import type { LoadedResourceBundle } from "./load-resources.js";

export interface ApplySummary {
  appliedAgents: number;
  appliedFunctions: number;
  appliedTemplates: number;
  appliedCampaigns: number;
}

export function applyResourceBundle(bundle: LoadedResourceBundle): ApplySummary {
  let appliedAgents = 0;
  if (bundle.agent !== null) {
    applyAgent(bundle.agent);
    appliedAgents = 1;
  }

  for (const agentFunction of bundle.functions) {
    applyAgentFunction(agentFunction);
  }

  for (const template of bundle.templates) {
    applyTemplate(template);
  }

  for (const campaign of bundle.campaigns) {
    applyCampaign(campaign);
  }

  return {
    appliedAgents,
    appliedFunctions: bundle.functions.length,
    appliedTemplates: bundle.templates.length,
    appliedCampaigns: bundle.campaigns.length,
  };
}
