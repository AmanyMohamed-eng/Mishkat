import { z } from "zod";

export const surahNumberSchema = z.object({
  surahNumber: z.coerce
    .number()
    .int()
    .min(1, "Surah number must be at least 1")
    .max(114, "Surah number cannot exceed 114"),
});

export const ayahParamsSchema = z.object({
  surahNumber: z.coerce.number().int().min(1).max(114),

  ayahNumber: z.coerce.number().int().min(1).max(286),
});

export const searchAyahsSchema = z.object({
  query: z
    .string()
    .trim()
    .min(1, "Search query is required")
    .max(100, "Search query is too long"),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const tafsirSourceQuerySchema = z.object({
  sourceKey: z.string().trim().min(1).max(100).optional(),
});

export type SurahNumberParams = z.infer<typeof surahNumberSchema>;

export type AyahParams = z.infer<typeof ayahParamsSchema>;

export type SearchAyahsQuery = z.infer<typeof searchAyahsSchema>;
