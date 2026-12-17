import { z } from "zod";

export const agentTypes = ["whatsapp", "voice"] as const;

export const agentSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  type: z.enum(agentTypes),
  model: z.string().min(1),
  autoReply: z.boolean(),
  languages: z.array(z.string().min(1)),
  instructions: z.string().min(1),
  knowledgeBaseFiles: z.array(z.string().min(1)),
  functions: z.array(z.string().min(1)),
});

export type AgentResource = z.infer<typeof agentSchema>;
