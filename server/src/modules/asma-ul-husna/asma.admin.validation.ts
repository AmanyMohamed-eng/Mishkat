import { z } from "zod";
import { CONTENT_STATUSES } from "../../shared/content-status.js";

const statusSchema = z.enum(CONTENT_STATUSES);

const referenceSchema = z.object({
  title: z.string().trim().min(1).max(300),
  author: z.string().trim().max(200).nullable().optional(),
  sourceUrl: z.string().trim().url().or(z.literal("")).nullable().optional(),
  description: z.string().trim().max(2000).nullable().optional(),
}).strict();

const videoSchema = z.object({
  title: z.string().trim().min(1).max(300),
  url: z.string().trim().url(),
  speaker: z.string().trim().min(1).max(200),
  source: z.literal("youtube").default("youtube"),
}).strict();

const nameFieldsSchema = z.object({
  order: z.number().int().min(1).max(99),
  nameArabic: z.string().trim().min(1).max(200),
  transliteration: z.string().trim().min(1).max(200),
  meaning: z.string().trim().min(1).max(1000),
  explanation: z.string().trim().min(1).max(10000),
  references: z.array(referenceSchema).max(50).default([]),
  video: videoSchema.nullable().default(null),
});

export const createAsmaNameSchema = nameFieldsSchema.strict();
export const updateAsmaNameSchema = nameFieldsSchema.partial()
  .extend({ status: statusSchema.optional() })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

export const adminAsmaListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: statusSchema.optional(),
  search: z.string().trim().max(200).optional(),
});

export const adminAsmaIdParamsSchema = z.object({
  id: z.string().regex(/^[a-f0-9]{24}$/i, "Invalid MongoDB ID"),
});

export type CreateAsmaNameInput = z.infer<typeof createAsmaNameSchema>;
export type UpdateAsmaNameInput = z.infer<typeof updateAsmaNameSchema>;
export type AdminAsmaListQuery = z.infer<typeof adminAsmaListQuerySchema>;
