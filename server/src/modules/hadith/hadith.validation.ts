import { z } from "zod";
import { CONTENT_STATUSES } from "../../shared/content-status.js";

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ID");

export const getHadithQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),

  category: z.string().trim().optional(),

  type: z.enum(["nabawi", "qudsi"]).optional(),

  grade: z.enum(["sahih", "hasan", "daif", "mawdu"]).optional(),

  search: z.string().trim().max(200).optional(),
});

export const getHadithParamsSchema = z.object({
  id: objectIdSchema,
});

export const getCategoryParamsSchema = z.object({
  slug: z.string().trim().min(1).max(100),
});

export const getBookParamsSchema = z.object({
  slug: z.string().trim().min(1).max(100),
});

export type GetHadithQuery = z.infer<typeof getHadithQuerySchema>;


const statusSchema = z.enum(CONTENT_STATUSES);
const gradeSchema = z.enum(["sahih", "hasan", "daif", "mawdu", "unknown"]);

const narrationSchema = z.object({
  book: objectIdSchema,
  hadithNumber: z.string().trim().min(1).max(100),
  chapter: z.string().trim().max(300).default(""),
  narrator: z.string().trim().max(300).default(""),
  grade: gradeSchema.default("unknown"),
  gradingScholar: z.string().trim().max(200).default(""),
  sourceUrl: z.string().trim().url().or(z.literal("")).default(""),
  wording: z.string().trim().max(20000).default(""),
}).strict();

const hadithFieldsSchema = z.object({
  slug: z.string().trim().min(1).max(150).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().trim().min(1).max(300),
  textArabic: z.string().trim().min(1).max(30000),
  textEnglish: z.string().trim().max(30000).default(""),
  hadithType: z.enum(["nabawi", "qudsi"]),
  category: objectIdSchema,
  primaryNarrator: z.string().trim().min(1).max(300),
  primaryGrade: gradeSchema,
  narrations: z.array(narrationSchema).min(1).max(100),
  explanation: z.string().trim().max(20000).default(""),
  benefits: z.array(z.string().trim().min(1).max(1000)).max(100).default([]),
  relatedTopics: z.array(z.string().trim().min(1).max(200)).max(100).default([]),
  occasion: z.string().trim().max(1000).default(""),
  keywords: z.array(z.string().trim().min(1).max(100)).max(100).default([]),
  order: z.number().int().min(1),
  reviewedBy: z.string().trim().max(200).default(""),
  reviewNotes: z.string().trim().max(5000).default(""),
});

export const createHadithSchema = hadithFieldsSchema.strict();
export const updateHadithSchema = hadithFieldsSchema.partial()
  .extend({ status: statusSchema.optional() })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

export const adminHadithQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: statusSchema.optional(),
  category: objectIdSchema.optional(),
  type: z.enum(["nabawi", "qudsi"]).optional(),
  grade: gradeSchema.optional(),
  search: z.string().trim().max(200).optional(),
});

const categoryFieldsSchema = z.object({
  nameArabic: z.string().trim().min(1).max(150),
  nameEnglish: z.string().trim().min(1).max(150),
  slug: z.string().trim().min(1).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(1000).default(""),
  order: z.number().int().min(1),
});
export const createHadithCategorySchema = categoryFieldsSchema.strict();
export const updateHadithCategorySchema = categoryFieldsSchema.partial()
  .extend({ status: statusSchema.optional() }).strict()
  .refine((data) => Object.keys(data).length > 0);

const bookFieldsSchema = z.object({
  nameArabic: z.string().trim().min(1).max(200),
  nameEnglish: z.string().trim().min(1).max(200),
  author: z.string().trim().min(1).max(200),
  slug: z.string().trim().min(1).max(100).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(2000).default(""),
  sourceUrl: z.string().trim().url().or(z.literal("")).default(""),
  order: z.number().int().min(1),
});
export const createHadithBookSchema = bookFieldsSchema.strict();
export const updateHadithBookSchema = bookFieldsSchema.partial()
  .extend({ status: statusSchema.optional() }).strict()
  .refine((data) => Object.keys(data).length > 0);

export const adminHadithResourcesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: statusSchema.optional(),
  search: z.string().trim().max(200).optional(),
});

export type AdminHadithQuery = z.infer<typeof adminHadithQuerySchema>;
export type CreateHadithInput = z.infer<typeof createHadithSchema>;
export type UpdateHadithInput = z.infer<typeof updateHadithSchema>;
export type CreateHadithCategoryInput = z.infer<typeof createHadithCategorySchema>;
export type UpdateHadithCategoryInput = z.infer<typeof updateHadithCategorySchema>;
export type CreateHadithBookInput = z.infer<typeof createHadithBookSchema>;
export type UpdateHadithBookInput = z.infer<typeof updateHadithBookSchema>;
export type AdminHadithResourcesQuery = z.infer<typeof adminHadithResourcesQuerySchema>;
