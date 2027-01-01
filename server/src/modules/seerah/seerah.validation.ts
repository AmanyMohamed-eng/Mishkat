import { z } from "zod";
import { CONTENT_STATUSES } from "../../shared/content-status.js";

const objectIdSchema = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid MongoDB ID");
const statusSchema = z.enum(CONTENT_STATUSES);
const slugSchema = z.string().trim().min(1).max(150).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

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
  id: objectIdSchema,
});

export const seerahSlugParamsSchema = z.object({
  slug: z.string().trim().min(1).max(150),
});

const periodFieldsSchema = z.object({
  titleArabic: z.string().trim().min(1).max(200),
  titleEnglish: z.string().trim().min(1).max(200),
  slug: slugSchema,
  description: z.string().trim().min(1).max(5000),
  order: z.number().int().min(1),
  startLabel: z.string().trim().max(200).default(""),
  endLabel: z.string().trim().max(200).default(""),
  coverImage: z.string().trim().url().nullable().default(null),
  videoUrl: z.string().trim().url().or(z.literal("")).default(""),
  videoTitle: z.string().trim().max(300).default(""),
  videoChannel: z.string().trim().max(200).default(""),
  videoStartSeconds: z.number().int().min(0).default(0),
});

export const createSeerahPeriodSchema = periodFieldsSchema.strict();
export const updateSeerahPeriodSchema = periodFieldsSchema.partial()
  .extend({ status: statusSchema.optional() })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

const sourceSchema = z.object({
  title: z.string().trim().min(1).max(300),
  author: z.string().trim().max(200).default(""),
  sourceType: z.enum([
    "quran",
    "hadith",
    "seerah_book",
    "history_book",
    "academic_reference",
  ]),
  volume: z.string().trim().max(100).default(""),
  page: z.string().trim().max(100).default(""),
  chapter: z.string().trim().max(300).default(""),
  sourceUrl: z.string().trim().url().or(z.literal("")).default(""),
  notes: z.string().trim().max(2000).default(""),
}).strict();

const relatedTextSchema = z.object({
  type: z.enum(["quran", "hadith"]),
  referenceId: objectIdSchema.nullable().default(null),
  referenceLabel: z.string().trim().min(1).max(300),
}).strict();

const eventFieldsSchema = z.object({
  titleArabic: z.string().trim().min(1).max(300),
  titleEnglish: z.string().trim().min(1).max(300),
  slug: slugSchema,
  period: objectIdSchema,
  summary: z.string().trim().min(1).max(2000),
  contentArabic: z.string().trim().min(1).max(50000),
  order: z.number().int().min(1),
  dateLabel: z.string().trim().max(200).default(""),
  dateHijri: z.string().trim().max(100).default(""),
  dateGregorian: z.string().trim().max(100).default(""),
  dateCertainty: z.enum(["established", "approximate", "disputed", "unknown"]).default("unknown"),
  location: z.string().trim().max(300).default(""),
  characters: z.array(z.string().trim().min(1).max(200)).max(100).default([]),
  relatedTexts: z.array(relatedTextSchema).max(100).default([]),
  sources: z.array(sourceSchema).min(1).max(50),
  lessons: z.array(z.string().trim().min(1).max(1000)).max(100).default([]),
  keywords: z.array(z.string().trim().min(1).max(100)).max(100).default([]),
  previousEvent: objectIdSchema.nullable().default(null),
  nextEvent: objectIdSchema.nullable().default(null),
  reviewedBy: z.string().trim().max(200).default(""),
  reviewNotes: z.string().trim().max(5000).default(""),
});

export const createSeerahEventSchema = eventFieldsSchema.strict();
export const updateSeerahEventSchema = eventFieldsSchema.partial()
  .extend({ status: statusSchema.optional() })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

export const adminSeerahResourcesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: statusSchema.optional(),
  search: z.string().trim().max(200).optional(),
});

export const adminSeerahEventsQuerySchema = adminSeerahResourcesQuerySchema.extend({
  period: objectIdSchema.optional(),
  dateCertainty: z.enum(["established", "approximate", "disputed", "unknown"]).optional(),
});

export type GetEventsQuery = z.infer<typeof getEventsQuerySchema>;
export type AdminSeerahResourcesQuery = z.infer<typeof adminSeerahResourcesQuerySchema>;
export type AdminSeerahEventsQuery = z.infer<typeof adminSeerahEventsQuerySchema>;
export type CreateSeerahPeriodInput = z.infer<typeof createSeerahPeriodSchema>;
export type UpdateSeerahPeriodInput = z.infer<typeof updateSeerahPeriodSchema>;
export type CreateSeerahEventInput = z.infer<typeof createSeerahEventSchema>;
export type UpdateSeerahEventInput = z.infer<typeof updateSeerahEventSchema>;
