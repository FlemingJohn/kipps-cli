import { z } from "zod";

export const httpMethods = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;

export const functionSchema = z.object({
  name: z.string().min(1),
  method: z.enum(httpMethods),
  url: z.string().url(),
  headers: z.record(z.string()),
  attributes: z.array(z.string().min(1)),
});

export type AgentFunctionResource = z.infer<typeof functionSchema>;
