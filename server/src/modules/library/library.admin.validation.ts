import { z } from "zod";
import { CONTENT_STATUSES } from "../../shared/content-status.js";

const objectIdSchema = z.string().regex(/^[a-f0-9]{24}$/i, "Invalid MongoDB ID");
const statusSchema = z.enum(CONTENT_STATUSES);

const libraryFieldsSchema = z.object({
  slug: z.string().trim().min(1).max(150).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  nameArabic: z.string().trim().min(1).max(300),
  summary: z.string().trim().min(1).max(5000),
  ayahRefs: z.array(z.string().trim().min(1).max(200)).max(200).default([]),
  hadithSlugs: z.array(z.string().trim().min(1).max(150)).max(200).default([]),
  sources: z.array(z.string().trim().min(1).max(2000)).min(1).max(100),
  order: z.number().int().min(1),
});

export const createLibraryItemSchema = libraryFieldsSchema.strict();
export const updateLibraryItemSchema = libraryFieldsSchema.partial()
  .extend({ status: statusSchema.optional() })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  });

export const adminLibraryListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: statusSchema.optional(),
  search: z.string().trim().max(200).optional(),
});

export const adminLibraryIdParamsSchema = z.object({
  id: objectIdSchema,
});

export type CreateLibraryItemInput = z.infer<typeof createLibraryItemSchema>;
export type UpdateLibraryItemInput = z.infer<typeof updateLibraryItemSchema>;
export type AdminLibraryListQuery = z.infer<typeof adminLibraryListQuerySchema>;
