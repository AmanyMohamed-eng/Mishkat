import { z } from "zod";

export const asmaOrderSchema = z.object({
  order: z.coerce.number().int().min(1).max(99),
});

export const searchAsmaSchema = z.object({
  query: z.string().trim().min(1).max(100),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type SearchAsmaQuery = z.infer<typeof searchAsmaSchema>;
