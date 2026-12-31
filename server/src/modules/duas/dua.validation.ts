import { z } from "zod";

export const getDuasQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  category: z.string().optional(),
  sourceType: z.enum(["quran", "hadith"]).optional(),
  search: z.string().trim().max(200).optional(),
});

export const getDuaParamsSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, "Invalid dua ID"),
});

export const getCategoryParamsSchema = z.object({
  slug: z.string().min(1).max(100),
});

export type GetDuasQuery = z.infer<typeof getDuasQuerySchema>;
