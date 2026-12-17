import { z } from "zod";

export const templateCategories = ["UTILITY", "MARKETING", "AUTHENTICATION"] as const;

export const templateStatuses = ["pending", "approved", "rejected"] as const;

export const templateSchema = z.object({
  name: z.string().min(1),
  category: z.enum(templateCategories),
  language: z.string().min(1),
  status: z.enum(templateStatuses),
  body: z.string().min(1),
});

export type TemplateResource = z.infer<typeof templateSchema>;
