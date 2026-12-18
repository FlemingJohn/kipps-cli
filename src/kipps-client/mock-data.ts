import type { AgentResource } from "../resources/agent-schema.js";
import type { CampaignResource } from "../resources/campaign-schema.js";
import type { ContactResource } from "../resources/contact-schema.js";
import type { AgentFunctionResource } from "../resources/function-schema.js";
import type { TemplateResource } from "../resources/template-schema.js";
import { readCurrentSession, requireSignedInSession, signOutSession, type LoginSession } from "./auth.js";
import {
  initialAgents,
  initialCampaigns,
  initialChatTurns,
  initialContacts,
  initialDoctorChecks,
  initialFunctions,
  initialTemplates,
  initialTraces,
  type ChatTurn,
  type DoctorCheckItem,
  type TraceEntry,
} from "./mock-seed.js";

let agentsStore: AgentResource[] = structuredClone(initialAgents);
let functionsStore: AgentFunctionResource[] = structuredClone(initialFunctions);
let campaignsStore: CampaignResource[] = structuredClone(initialCampaigns);
let contactsStore: ContactResource[] = structuredClone(initialContacts);
let templatesStore: TemplateResource[] = structuredClone(initialTemplates);
let tracesStore: TraceEntry[] = structuredClone(initialTraces);

function formatCurrentClockTime(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  return `${hours}:${minutes}:${seconds}`;
}

export function resetMockStore(): void {
  signOutSession();
  agentsStore = structuredClone(initialAgents);
  functionsStore = structuredClone(initialFunctions);
  campaignsStore = structuredClone(initialCampaigns);
  contactsStore = structuredClone(initialContacts);
  templatesStore = structuredClone(initialTemplates);
  tracesStore = structuredClone(initialTraces);
}

export function getAccountSummary(): LoginSession {
  return readCurrentSession();
}

export function listAgents(): AgentResource[] {
  requireSignedInSession();
  return agentsStore;
}

export function getAgentByIdentifier(identifier: string): AgentResource | undefined {
  requireSignedInSession();
  return agentsStore.find((agent) => agent.id === identifier || agent.name === identifier);
}

export function applyAgent(agent: AgentResource): AgentResource {
  requireSignedInSession();
  const existingIndex = agentsStore.findIndex((item) => item.name === agent.name);
  const savedAgent: AgentResource = {
    ...agent,
    id: agent.id ?? `agent-${agent.name.toLowerCase().split(" ").join("-")}`,
  };
  if (existingIndex === -1) {
    agentsStore.push(savedAgent);
  } else {
    agentsStore[existingIndex] = savedAgent;
  }
  return savedAgent;
}

export function duplicateAgent(identifier: string): AgentResource {
  requireSignedInSession();
  const original = getAgentByIdentifier(identifier);
  if (original === undefined) {
    throw new Error(`Agent not found: ${identifier}`);
  }
  const copy: AgentResource = {
    ...structuredClone(original),
    id: `${original.id ?? "agent"}-copy`,
    name: `${original.name} Copy`,
  };
  agentsStore.push(copy);
  return copy;
}

export function listFunctions(): AgentFunctionResource[] {
  requireSignedInSession();
  return functionsStore;
}

export function applyAgentFunction(agentFunction: AgentFunctionResource): AgentFunctionResource {
  requireSignedInSession();
  const existingIndex = functionsStore.findIndex((item) => item.name === agentFunction.name);
  if (existingIndex === -1) {
    functionsStore.push(agentFunction);
  } else {
    functionsStore[existingIndex] = agentFunction;
  }
  return agentFunction;
}

export function listCampaigns(): CampaignResource[] {
  requireSignedInSession();
  return campaignsStore;
}

export function applyCampaign(campaign: CampaignResource): CampaignResource {
  requireSignedInSession();
  const existingIndex = campaignsStore.findIndex((item) => item.uuid === campaign.uuid || item.name === campaign.name);
  if (existingIndex === -1) {
    campaignsStore.push(campaign);
  } else {
    campaignsStore[existingIndex] = campaign;
  }
  return campaign;
}

export function startCampaign(campaignUuid: string): CampaignResource {
  requireSignedInSession();
  const campaign = campaignsStore.find((item) => item.uuid === campaignUuid || item.name === campaignUuid);
  if (campaign === undefined) {
    throw new Error(`Campaign not found: ${campaignUuid}`);
  }
  campaign.status = "running";
  return campaign;
}

export function checkCampaignWorkflow(campaign: CampaignResource): { valid: boolean; issues: string[] } {
  const issues: string[] = [];
  const nodeIds = new Set(campaign.nodes.map((node) => node.id));
  for (const edge of campaign.edges) {
    if (!nodeIds.has(edge.from)) {
      issues.push(`Missing source node: ${edge.from}`);
    }
    if (!nodeIds.has(edge.to)) {
      issues.push(`Missing target node: ${edge.to}`);
    }
  }
  return { valid: issues.length === 0, issues };
}

export function listContacts(): ContactResource[] {
  requireSignedInSession();
  return contactsStore;
}

export function importContactsFromCsv(csvContent: string): number {
  requireSignedInSession();
  const lines = csvContent
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length <= 1) {
    return 0;
  }

  let importedCount = 0;
  for (const line of lines.slice(1)) {
    const columns = line.split(",").map((column) => column.trim());
    const phone = columns[0] ?? "";
    const name = columns[1] ?? "";
    if (phone.length === 0 || name.length === 0) {
      continue;
    }
    contactsStore.push({
      phone,
      name,
      city: columns[2] ?? "Bengaluru",
      applianceType: columns[3] ?? "Air Conditioner",
      ticketId: columns[4] ?? `RP-${1050 + importedCount}`,
      ticketStatus: "new",
      tags: ["imported"],
      lastMessage: "Imported from CSV",
    });
    importedCount += 1;
  }
  return importedCount;
}

export function exportContactsToCsv(): string {
  requireSignedInSession();
  const header = "phone,name,city,applianceType,ticketId,ticketStatus";
  const rows = contactsStore.map(
    (contact) =>
      `${contact.phone},${contact.name},${contact.city},${contact.applianceType},${contact.ticketId},${contact.ticketStatus}`,
  );
  return [header, ...rows].join("\n");
}

export function listTemplates(): TemplateResource[] {
  requireSignedInSession();
  return templatesStore;
}

export function applyTemplate(template: TemplateResource): TemplateResource {
  requireSignedInSession();
  const existingIndex = templatesStore.findIndex((item) => item.name === template.name);
  if (existingIndex === -1) {
    templatesStore.push(template);
  } else {
    templatesStore[existingIndex] = template;
  }
  return template;
}

export function syncTemplates(): TemplateResource[] {
  requireSignedInSession();
  templatesStore = templatesStore.map((template) =>
    template.status === "pending" ? { ...template, status: "approved" } : template,
  );
  return templatesStore;
}

export function listTraces(): TraceEntry[] {
  requireSignedInSession();
  return tracesStore;
}

export function createMockTraceEntry(stepNumber: number): TraceEntry {
  requireSignedInSession();
  const sampleSteps: Array<Omit<TraceEntry, "id" | "timestamp">> = [
    {
      functionName: "report_issue",
      stepName: "check_warranty",
      summary: "in_warranty 14 months",
      durationMilliseconds: 94,
      status: "ok",
      payload: { ticketId: "RP-1047", warrantyStatus: "in_warranty" },
    },
    {
      functionName: "confirm_visit_booking",
      stepName: "assign_technician",
      summary: "Bengaluru afternoon slot",
      durationMilliseconds: 158,
      status: "ok",
      payload: { ticketId: "RP-1047", slot: "afternoon" },
    },
    {
      functionName: "report_issue",
      stepName: "safety_scan",
      summary: "spark detected -> urgent",
      durationMilliseconds: 41,
      status: "escalated",
      payload: { ticketId: "RP-1048", dangerWord: "spark" },
    },
  ];
  const chosen = sampleSteps[stepNumber % sampleSteps.length]!;
  const entry: TraceEntry = {
    id: `trace-live-${Date.now()}-${stepNumber}`,
    timestamp: formatCurrentClockTime(),
    ...chosen,
  };
  tracesStore.push(entry);
  return entry;
}

export function getInitialChatTurns(): ChatTurn[] {
  return structuredClone(initialChatTurns);
}

export function sendMockChatMessage(agentName: string, customerMessage: string): ChatTurn {
  requireSignedInSession();
  const normalized = customerMessage.toLowerCase();
  const timestamp = formatCurrentClockTime();

  if (normalized.includes("book") || normalized.includes("technician") || normalized.includes("visit")) {
    tracesStore.push({
      id: `trace-chat-${Date.now()}`,
      timestamp,
      functionName: "confirm_visit_booking",
      stepName: "visit_booked",
      summary: "2026-12-19 morning",
      durationMilliseconds: 412,
      status: "ok",
      payload: { agentName, customerMessage, visitSlot: "morning" },
    });
    return {
      id: `turn-${Date.now()}`,
      sender: "agent",
      calledFunction: "confirm_visit_booking",
      text: "Which day works best for you? Morning, afternoon, or evening?",
      traceSummary: "trace: confirm_visit_booking -> 200 visit_booked (412 ms)",
    };
  }

  if (normalized.includes("spark") || normalized.includes("smoke") || normalized.includes("fire") || normalized.includes("burn")) {
    tracesStore.push({
      id: `trace-chat-${Date.now()}`,
      timestamp,
      functionName: "report_issue",
      stepName: "urgent_safety_escalation",
      summary: "danger word detected",
      durationMilliseconds: 52,
      status: "escalated",
      payload: { agentName, customerMessage, action: "urgent_safety_escalation" },
    });
    return {
      id: `turn-${Date.now()}`,
      sender: "agent",
      calledFunction: "report_issue",
      text: "Please switch off and unplug the appliance immediately. I have escalated this to our safety team.",
      traceSummary: "trace: report_issue -> urgent_safety_escalation (52 ms)",
    };
  }

  if (normalized.includes("rating") || normalized.includes("star") || normalized.includes("feedback")) {
    tracesStore.push({
      id: `trace-chat-${Date.now()}`,
      timestamp,
      functionName: "submit_rating",
      stepName: "save_feedback",
      summary: "rating recorded",
      durationMilliseconds: 108,
      status: "ok",
      payload: { agentName, customerMessage },
    });
    return {
      id: `turn-${Date.now()}`,
      sender: "agent",
      calledFunction: "submit_rating",
      text: "Thank you for sharing your feedback! I have saved your rating on the ticket.",
      traceSummary: "trace: submit_rating -> 200 saved (108 ms)",
    };
  }

  tracesStore.push({
    id: `trace-chat-${Date.now()}`,
    timestamp,
    functionName: "report_issue",
    stepName: "diagnose",
    summary: "can-fix 0.94",
    durationMilliseconds: 315,
    status: "ok",
    payload: { agentName, customerMessage },
  });
  return {
    id: `turn-${Date.now()}`,
    sender: "agent",
    calledFunction: "report_issue",
    text: `Checked knowledge base for "${customerMessage.trim()}". Would you like guided video steps or a technician visit?`,
    traceSummary: "trace: report_issue -> 200 diagnosed (315 ms)",
  };
}

export function runDoctorChecks(): DoctorCheckItem[] {
  requireSignedInSession();
  return structuredClone(initialDoctorChecks);
}
