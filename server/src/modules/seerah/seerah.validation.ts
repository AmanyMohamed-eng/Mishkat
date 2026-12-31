import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const getPeriodsQuerySchema = z.object({
  status: z.enum(["published"]).optional(),
});

export const getEventsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  period: z.string().min(1).optional(),
  search: z.string().trim().max(200).optional(),
});

export const seerahIdParamsSchema = z.object({
  id: z.string().regex(objectIdRegex, "Invalid event ID"),
});

export const seerahSlugParamsSchema = z.object({
  slug: z.string().trim().min(1).max(150),
});

export type GetEventsQuery = z.infer<typeof getEventsQuerySchema>;
