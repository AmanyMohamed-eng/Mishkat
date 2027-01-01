import { z } from "zod";
import { CONTENT_STATUSES } from "../../shared/content-status.js";

const objectId = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid MongoDB ID");
const status = z.enum(CONTENT_STATUSES);
const slug = z.string().trim().min(1).max(150).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const textArray = (maxItems = 100, maxLength = 500) =>
  z.array(z.string().trim().min(1).max(maxLength)).max(maxItems).default([]);
const sourceSchema = z.object({
  title: z.string().trim().min(1).max(300),
  author: z.string().trim().max(200).optional(),
  sourceType: z.enum(["quran", "hadith", "biography", "history", "academic"]),
  volume: z.string().trim().max(100).optional(),
  page: z.string().trim().max(100).optional(),
  chapter: z.string().trim().max(300).optional(),
  hadithNumber: z.string().trim().max(100).optional(),
  grading: z.string().trim().max(200).optional(),
  sourceUrl: z.string().trim().url().or(z.literal("")).optional(),
  notes: z.string().trim().max(2000).optional(),
}).strict();

const companionFields = z.object({
  nameArabic: z.string().trim().min(1).max(200),
  nameEnglish: z.string().trim().min(1).max(200),
  fullName: z.string().trim().min(1).max(500),
  slug,
  kunya: z.string().trim().max(200).optional(),
  laqab: z.string().trim().max(200).optional(),
  gender: z.enum(["male", "female"]),
  birthDate: z.string().trim().max(100).optional(),
  deathDate: z.string().trim().max(100).optional(),
  birthPlace: z.string().trim().max(200).optional(),
  deathPlace: z.string().trim().max(200).optional(),
  tribe: z.string().trim().max(200).optional(),
  father: objectId.nullable().optional(),
  mother: objectId.nullable().optional(),
  spouses: z.array(objectId).max(100).default([]),
  children: z.array(objectId).max(200).default([]),
  islamConversion: z.string().trim().max(1000).optional(),
  islamConversionOrder: z.number().int().min(1).optional(),
  description: z.string().trim().min(1).max(5000),
  biography: z.string().trim().min(1).max(50000),
  majorEvents: textArray(100, 1000),
  virtues: textArray(100, 1000),
  achievements: textArray(100, 1000),
  categories: z.array(objectId).max(50).default([]),
  relatedCharacters: z.array(objectId).max(100).default([]),
  quranReferences: textArray(100, 500),
  hadithReferences: textArray(200, 500),
  sources: z.array(sourceSchema).max(100).default([]),
  videoUrl: z.string().trim().url().or(z.literal("")).optional(),
  videoTitle: z.string().trim().max(300).optional(),
  videoChannel: z.string().trim().max(200).optional(),
  keywords: textArray(100, 100),
});
export const createCompanionSchema = companionFields.strict();
export const updateCompanionSchema = companionFields.partial().extend({ status: status.optional() })
  .strict().refine((data) => Object.keys(data).length > 0, { message: "At least one field is required." });

const categoryFields = z.object({
  nameArabic: z.string().trim().min(1).max(200),
  nameEnglish: z.string().trim().min(1).max(200),
  slug,
  description: z.string().trim().min(1).max(3000),
  order: z.number().int().min(1),
});
export const createCompanionCategorySchema = categoryFields.strict();
export const updateCompanionCategorySchema = categoryFields.partial().extend({ status: status.optional() })
  .strict().refine((data) => Object.keys(data).length > 0, { message: "At least one field is required." });

const eventSourceSchema = z.object({
  title: z.string().trim().min(1).max(300),
  author: z.string().trim().max(200).optional(),
  sourceUrl: z.string().trim().url().or(z.literal("")).optional(),
  notes: z.string().trim().max(2000).optional(),
}).strict();
const eventFields = z.object({
  titleArabic: z.string().trim().min(1).max(300),
  titleEnglish: z.string().trim().min(1).max(300),
  slug,
  description: z.string().trim().min(1).max(10000),
  dateLabel: z.string().trim().max(200).optional(),
  dateCertainty: z.enum(["established", "approximate", "disputed", "unknown"]).default("unknown"),
  companions: z.array(objectId).min(1).max(100),
  seerahEventSlug: z.string().trim().max(150).optional(),
  sources: z.array(eventSourceSchema).min(1).max(50),
  order: z.number().int().min(1),
});
export const createCompanionEventSchema = eventFields.strict();
export const updateCompanionEventSchema = eventFields.partial().extend({ status: status.optional() })
  .strict().refine((data) => Object.keys(data).length > 0, { message: "At least one field is required." });

export const adminListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: status.optional(),
  search: z.string().trim().max(200).optional(),
});
export const adminCompanionQuerySchema = adminListQuerySchema.extend({
  gender: z.enum(["male", "female"]).optional(),
  category: objectId.optional(),
});
export const adminEventQuerySchema = adminListQuerySchema.extend({
  companion: objectId.optional(),
  dateCertainty: z.enum(["established", "approximate", "disputed", "unknown"]).optional(),
});
export const adminIdParamsSchema = z.object({ id: objectId });

export type AdminListQuery = z.infer<typeof adminListQuerySchema>;
export type AdminCompanionQuery = z.infer<typeof adminCompanionQuerySchema>;
export type AdminEventQuery = z.infer<typeof adminEventQuerySchema>;
export type CreateCompanionInput = z.infer<typeof createCompanionSchema>;
export type UpdateCompanionInput = z.infer<typeof updateCompanionSchema>;
export type CreateCategoryInput = z.infer<typeof createCompanionCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCompanionCategorySchema>;
export type CreateCompanionEventInput = z.infer<typeof createCompanionEventSchema>;
export type UpdateCompanionEventInput = z.infer<typeof updateCompanionEventSchema>;
