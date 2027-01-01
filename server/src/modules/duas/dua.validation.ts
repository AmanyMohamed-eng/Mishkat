import { z } from "zod";
import { CONTENT_STATUSES } from "../../shared/content-status.js";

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

const duaFieldsSchema = z.object({
  title: z.string().trim().min(1).max(200),
  category: z.string().regex(/^[a-f\d]{24}$/i, "Invalid category ID"),
  textArabic: z.string().trim().min(1),
  translation: z.string().trim().max(10000).default(""),
  transliteration: z.string().trim().max(10000).default(""),
  sourceType: z.enum(["quran", "hadith"]),
  source: z.object({
    book: z.string().trim().min(1).max(200),
    reference: z.string().trim().min(1).max(200),
    narrator: z.string().trim().max(200).default(""),
    hadithGrade: z.enum(["sahih", "hasan", "daif", "not_applicable"]).default("not_applicable"),
    sourceUrl: z.string().trim().url().or(z.literal("")).default(""),
  }).strict(),
  repeatCount: z.number().int().min(1).max(1000).default(1),
  occasion: z.string().trim().max(500).default(""),
  notes: z.string().trim().max(5000).default(""),
  order: z.number().int().min(1),
});

export const createDuaSchema = duaFieldsSchema.strict();

export const updateDuaSchema = duaFieldsSchema
  .omit({ translation: true, transliteration: true, source: true, repeatCount: true, occasion: true, notes: true })
  .extend({
    translation: z.string().trim().max(10000).optional(),
    transliteration: z.string().trim().max(10000).optional(),
    source: duaFieldsSchema.shape.source.partial().optional(),
    repeatCount: z.number().int().min(1).max(1000).optional(),
    occasion: z.string().trim().max(500).optional(),
    notes: z.string().trim().max(5000).optional(),
    status: z.enum(CONTENT_STATUSES).optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

export const adminDuasQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.enum(CONTENT_STATUSES).optional(),
  category: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  sourceType: z.enum(["quran", "hadith"]).optional(),
  search: z.string().trim().max(200).optional(),
});

export type GetDuasQuery = z.infer<typeof getDuasQuerySchema>;
export type CreateDuaInput = z.infer<typeof createDuaSchema>;
export type UpdateDuaInput = z.infer<typeof updateDuaSchema>;
export type AdminDuasQuery = z.infer<typeof adminDuasQuerySchema>;
