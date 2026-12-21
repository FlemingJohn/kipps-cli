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
    model: "gemini-flash-latest",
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
    model: "gemini-flash-latest",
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
    model: "gemini-4-live",
    autoReply: true,
    languages: ["en", "ta"],
    instructions: "Handle guided repair calls and escalate urgent safety risks immediately.",
    knowledgeBaseFiles: ["safety-checklist.md", "error-codes.md"],
    functions: ["report_issue", "submit_rating"],
  },
  {
    id: "agent-warranty-desk",
    name: "Warranty Escalation Bot",
    type: "whatsapp",
    model: "gemini-flash-latest",
    autoReply: true,
    languages: ["en", "hi", "mr"],
    instructions: "Verify repeat faults within 30 days and assign zero-cost warranty revisits.",
    knowledgeBaseFiles: ["warranty-policy.md"],
    functions: ["report_issue", "confirm_visit_booking"],
  },
  {
    id: "agent-amc-renewal",
    name: "AMC Renewal Assistant",
    type: "whatsapp",
    model: "gemini-flash-latest",
    autoReply: false,
    languages: ["en", "hi"],
    instructions: "Follow up after repair completion to offer annual appliance care plans.",
    knowledgeBaseFiles: ["amc-plans.md"],
    functions: ["submit_rating"],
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
    leadsToday: 14,
    savedCount: 14,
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
  {
    uuid: "camp-feedback-followup",
    name: "repairo-feedback-followup",
    status: "running",
    leadsToday: 9,
    savedCount: 9,
    errorCount: 0,
    nodes: [
      { id: "trigger", kind: "trigger", label: "Repair Closed" },
      { id: "router", kind: "router", label: "Router: rating <= 2" },
      { id: "save", kind: "action", label: "alert service manager" },
      { id: "end", kind: "end", label: "send thank you" },
    ],
    edges: [
      { from: "trigger", to: "router" },
      { from: "router", to: "save", condition: "true" },
      { from: "router", to: "end", condition: "false" },
    ],
  },
  {
    uuid: "camp-warranty-expiry",
    name: "repairo-warranty-expiry",
    status: "stopped",
    leadsToday: 0,
    savedCount: 0,
    errorCount: 0,
    nodes: [
      { id: "trigger", kind: "trigger", label: "Warranty Expiring" },
      { id: "router", kind: "router", label: "Router: repeat_fault is false" },
      { id: "save", kind: "action", label: "offer AMC renewal" },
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
  {
    phone: "+919880556677",
    name: "Ananya Iyer",
    city: "Hyderabad",
    applianceType: "Dishwasher",
    ticketId: "RP-1048",
    ticketStatus: "visit_booked",
    tags: ["dishwasher", "repeat-fault"],
    lastMessage: "Drain pump error E15 returned after 12 days",
  },
  {
    phone: "+919822334455",
    name: "Kabir Verma",
    city: "Mumbai",
    applianceType: "Smart TV",
    ticketId: "RP-1049",
    ticketStatus: "completed",
    tags: ["tv", "paid-visit"],
    lastMessage: "Backlight replaced, payment link paid",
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
    name: "warranty_check_passed",
    category: "UTILITY",
    language: "en",
    status: "approved",
    body: "Good news {{1}} — ticket {{2}} is covered under warranty. Free visit confirmed for {{3}}.",
  },
  {
    name: "payment_received",
    category: "UTILITY",
    language: "en",
    status: "pending",
    body: "Payment of Rs. {{1}} received for ticket {{2}}. Thank you for choosing Repairo.",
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
  {
    id: "trace-5",
    timestamp: "14:08:11",
    functionName: "report_issue",
    stepName: "check_warranty",
    summary: "in_warranty 11 months",
    durationMilliseconds: 73,
    status: "ok",
    payload: { ticketId: "RP-1047", warrantyStatus: "in_warranty" },
  },
  {
    id: "trace-6",
    timestamp: "14:09:45",
    functionName: "report_issue",
    stepName: "repeat_fault_check",
    summary: "E15 within 30 days",
    durationMilliseconds: 54,
    status: "ok",
    payload: { ticketId: "RP-1048", isRepeatFault: true, action: "book_free_visit" },
  },
  {
    id: "trace-7",
    timestamp: "14:11:02",
    functionName: "report_issue",
    stepName: "safety_scan",
    summary: "burning smell -> urgent",
    durationMilliseconds: 39,
    status: "escalated",
    payload: { ticketId: "RP-1045", dangerWord: "burning", action: "urgent_safety_escalation" },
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
    calledFunction: "report_issue",
    traceSummary: "trace: report_issue -> can-fix 0.97 (315 ms)",
    text: "E4 means blocked airflow. Is the air filter dirty? I can guide you on video.",
  },
  {
    id: "turn-3",
    sender: "customer",
    text: "Please book a technician for tomorrow morning",
  },
  {
    id: "turn-4",
    sender: "agent",
    calledFunction: "confirm_visit_booking",
    traceSummary: "trace: confirm_visit_booking -> 200 visit_booked (412 ms)",
    text: "Booked technician Karthik for 2026-12-19 morning slot on ticket RP-1043.",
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
    detail: "gemini-flash-latest, key present",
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
