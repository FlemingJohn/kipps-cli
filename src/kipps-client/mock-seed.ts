import type { AgentResource } from "../resources/agent-schema.js";
import type { CampaignResource } from "../resources/campaign-schema.js";
import type { ContactResource } from "../resources/contact-schema.js";
import type { AgentFunctionResource } from "../resources/function-schema.js";
import type { TemplateResource } from "../resources/template-schema.js";

export interface TraceEntry {
  id: string;
  timestamp: string;
  functionName: string;
  stepName: string;
  summary: string;
  durationMilliseconds: number;
  status: "ok" | "escalated" | "error";
  payload: Record<string, unknown>;
}

export interface ChatTurn {
  id: string;
  sender: "customer" | "agent";
  text: string;
  calledFunction?: string;
  traceSummary?: string;
}

export interface DoctorCheckItem {
  label: string;
  passed: boolean;
  detail: string;
}

export const initialAgents: AgentResource[] = [
  {
    id: "agent-repairo-service",
    name: "Repairo Service Agent",
    type: "whatsapp",
    model: "gemini-3.6-flash",
    autoReply: true,
    languages: ["en", "hi", "ta", "regional"],
    instructions:
      "Help customers diagnose home appliance issues, check warranty, guide safe DIY checks, or book a technician visit.",
    knowledgeBaseFiles: ["error-codes.md", "warranty-policy.md", "safety-checklist.md"],
    functions: ["report_issue"],
  },
  {
    id: "agent-lead-qualifier",
    name: "Lead Qualifier",
    type: "whatsapp",
    model: "gemini-3.6-flash",
    autoReply: false,
    languages: ["en", "hi"],
    instructions: "Collect appliance model, city, and preferred visit time from incoming leads.",
    knowledgeBaseFiles: ["service-coverage.md"],
    functions: ["confirm_visit_booking"],
  },
  {
    id: "agent-store-voicebot",
    name: "Store Voicebot",
    type: "voice",
    model: "gemini-live",
    autoReply: true,
    languages: ["en", "ta"],
    instructions: "Handle guided repair calls and escalate urgent safety risks immediately.",
    knowledgeBaseFiles: ["safety-checklist.md", "error-codes.md"],
    functions: ["report_issue", "submit_rating"],
  },
];

export const initialFunctions: AgentFunctionResource[] = [
  {
    name: "report_issue",
    method: "POST",
    url: "https://repairo.example.in/issue-reports",
    headers: { "x-repairo-api-key": "mock-key" },
    attributes: [
      "customerPhone",
      "applianceType",
      "applianceModel",
      "errorCode",
      "errorCodeMeaning",
      "problemDescription",
      "purchaseDate",
    ],
  },
];

export const initialCampaigns: CampaignResource[] = [
  {
    uuid: "camp-repairo-save-contact-fields",
    name: "repairo-save-contact-fields",
    status: "running",
    leadsToday: 7,
    savedCount: 7,
    errorCount: 0,
    nodes: [
      { id: "trigger", kind: "trigger", label: "API/Webhook" },
      { id: "router", kind: "router", label: "Router: ticket_id not empty" },
      { id: "save", kind: "action", label: "save contact" },
      { id: "end", kind: "end", label: "end" },
    ],
    edges: [
      { from: "trigger", to: "router" },
      { from: "router", to: "save", condition: "true" },
      { from: "router", to: "end", condition: "false" },
    ],
  },
  {
    uuid: "camp-visit-reminder",
    name: "repairo-visit-reminder",
    status: "paused",
    leadsToday: 12,
    savedCount: 11,
    errorCount: 1,
    nodes: [
      { id: "trigger", kind: "trigger", label: "Visit Booked" },
      { id: "router", kind: "router", label: "Router: slot is morning" },
      { id: "save", kind: "action", label: "send whatsapp reminder" },
      { id: "end", kind: "end", label: "end" },
    ],
    edges: [
      { from: "trigger", to: "router" },
      { from: "router", to: "save", condition: "true" },
      { from: "router", to: "end", condition: "false" },
    ],
  },
];

export const initialContacts: ContactResource[] = [
  {
    phone: "+919876543210",
    name: "Arjun Mehta",
    city: "Bengaluru",
    applianceType: "Air Conditioner",
    ticketId: "RP-1043",
    ticketStatus: "guided_repair_call",
    tags: ["ac", "warranty-active"],
    lastMessage: "E4 showing on display since morning",
  },
  {
    phone: "+919840112233",
    name: "Priya Raman",
    city: "Chennai",
    applianceType: "Washing Machine",
    ticketId: "RP-1044",
    ticketStatus: "visit_booked",
    tags: ["washer", "morning-slot"],
    lastMessage: "Confirmed technician visit for tomorrow morning",
  },
  {
    phone: "+919811223344",
    name: "Rohan Sharma",
    city: "Pune",
    applianceType: "Refrigerator",
    ticketId: "RP-1045",
    ticketStatus: "urgent_safety_escalation",
    tags: ["safety", "escalated"],
    lastMessage: "Burning smell coming from the back panel",
  },
  {
    phone: "+919820445566",
    name: "Sneha Nair",
    city: "Kochi",
    applianceType: "Microwave",
    ticketId: "RP-1046",
    ticketStatus: "completed",
    tags: ["rated-5"],
    lastMessage: "Working smoothly now, thank you!",
  },
  {
    phone: "+919900114422",
    name: "Vikram Patel",
    city: "Ahmedabad",
    applianceType: "Water Purifier",
    ticketId: "RP-1047",
    ticketStatus: "in_warranty_check",
    tags: ["ro", "filter-alert"],
    lastMessage: "Red blinking indicator after power cut",
  },
];

export const initialTemplates: TemplateResource[] = [
  {
    name: "repair_completed",
    category: "UTILITY",
    language: "en",
    status: "pending",
    body: "Hi {{1}}, your repair for ticket {{2}} is complete. Please reply with a rating from 1 to 5.",
  },
  {
    name: "visit_reminder",
    category: "UTILITY",
    language: "en",
    status: "approved",
    body: "Hi {{1}}, technician {{2}} is scheduled for {{3}}.",
  },
  {
    name: "safety_escalation_alert",
    category: "UTILITY",
    language: "en",
    status: "approved",
    body: "Urgent safety alert for ticket {{1}}. Unplug the appliance immediately; our team is calling you.",
  },
  {
    name: "amc_renewal_offer",
    category: "MARKETING",
    language: "en",
    status: "rejected",
    body: "Renew your Repairo annual care plan and save 20 percent today.",
  },
];

export const initialTraces: TraceEntry[] = [
  {
    id: "trace-1",
    timestamp: "14:02:09",
    functionName: "report_issue",
    stepName: "diagnose",
    summary: "safety 0.01  can-fix 0.97",
    durationMilliseconds: 820,
    status: "ok",
    payload: { ticketId: "RP-1043", errorCode: "E4", likelyPart: "air_filter" },
  },
  {
    id: "trace-2",
    timestamp: "14:02:10",
    functionName: "report_issue",
    stepName: "save_ticket",
    summary: "RP-1043",
    durationMilliseconds: 61,
    status: "ok",
    payload: { ticketId: "RP-1043", ticketStatus: "guided_repair_call" },
  },
  {
    id: "trace-3",
    timestamp: "14:03:51",
    functionName: "confirm_visit_booking",
    stepName: "record_booking",
    summary: "2026-12-19 morning",
    durationMilliseconds: 120,
    status: "ok",
    payload: { ticketId: "RP-1044", slot: "morning", technician: "Karthik" },
  },
  {
    id: "trace-4",
    timestamp: "14:06:20",
    functionName: "submit_rating",
    stepName: "escalate",
    summary: "low_rating, problem_back",
    durationMilliseconds: 44,
    status: "escalated",
    payload: { ticketId: "RP-1045", ratingScore: 1, problemReturned: true },
  },
];

export const initialChatTurns: ChatTurn[] = [
  {
    id: "turn-1",
    sender: "customer",
    text: "AC not cooling, E4 on the display",
  },
  {
    id: "turn-2",
    sender: "agent",
    text: "E4 means blocked airflow. Is the air filter dirty? I can guide you on video.",
  },
];

export const initialDoctorChecks: DoctorCheckItem[] = [
  {
    label: "auto-reply",
    passed: true,
    detail: "on",
  },
  {
    label: "model + key",
    passed: true,
    detail: "gemini-3.6-flash, key present",
  },
  {
    label: "gemini quota",
    passed: false,
    detail: "429 resource exhausted, resets in 00:42",
  },
  {
    label: "whatsapp number",
    passed: true,
    detail: "connected (+91 76048 31363)",
  },
];
