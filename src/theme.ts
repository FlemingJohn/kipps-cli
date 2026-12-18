export const kippsColors = {
  accent: "#C47DFF",
  text: "#F8FAFC",
  border: "#4B5563",
  muted: "gray",
  success: "green",
  warning: "yellow",
  danger: "red",
} as const;

export const statusColorMap: Record<string, string> = {
  on: kippsColors.success,
  off: kippsColors.warning,
  running: kippsColors.success,
  paused: kippsColors.warning,
  stopped: kippsColors.danger,
  draft: kippsColors.muted,
  approved: kippsColors.success,
  pending: kippsColors.warning,
  rejected: kippsColors.danger,
  ok: kippsColors.success,
  escalated: kippsColors.warning,
  error: kippsColors.danger,
  completed: kippsColors.success,
  visit_booked: kippsColors.success,
  guided_repair_call: kippsColors.accent,
  in_warranty_check: kippsColors.warning,
  urgent_safety_escalation: kippsColors.danger,
  new: kippsColors.accent,
};

export const diffOperationStyleMap: Record<
  "create" | "update" | "warning" | "unchanged",
  { symbol: string; color: string }
> = {
  create: { symbol: "+", color: kippsColors.success },
  update: { symbol: "~", color: kippsColors.warning },
  warning: { symbol: "!", color: kippsColors.accent },
  unchanged: { symbol: "=", color: kippsColors.muted },
};

export function getStatusColor(status: string): string {
  return statusColorMap[status] ?? kippsColors.text;
}
