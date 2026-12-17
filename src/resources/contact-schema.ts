import { z } from "zod";

export const contactSchema = z.object({
  phone: z.string().min(1),
  name: z.string().min(1),
  city: z.string().min(1),
  applianceType: z.string().min(1),
  ticketId: z.string().min(1),
  ticketStatus: z.string().min(1),
  tags: z.array(z.string().min(1)),
  lastMessage: z.string().min(1),
});

export type ContactResource = z.infer<typeof contactSchema>;
