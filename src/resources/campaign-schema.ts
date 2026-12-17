import { z } from "zod";

export const campaignStatuses = ["running", "paused", "stopped", "draft"] as const;

export const workflowNodeKinds = ["trigger", "router", "action", "end"] as const;

export const workflowNodeSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(workflowNodeKinds),
  label: z.string().min(1),
});

export const workflowEdgeSchema = z.object({
  from: z.string().min(1),
  to: z.string().min(1),
  condition: z.union([z.string(), z.boolean()]).optional(),
});

export const campaignSchema = z.object({
  uuid: z.string().min(1),
  name: z.string().min(1),
  status: z.enum(campaignStatuses),
  leadsToday: z.number().int().nonnegative().default(0),
  savedCount: z.number().int().nonnegative().default(0),
  errorCount: z.number().int().nonnegative().default(0),
  nodes: z.array(workflowNodeSchema),
  edges: z.array(workflowEdgeSchema),
});

export type WorkflowNode = z.infer<typeof workflowNodeSchema>;
export type WorkflowEdge = z.infer<typeof workflowEdgeSchema>;
export type CampaignResource = z.infer<typeof campaignSchema>;
