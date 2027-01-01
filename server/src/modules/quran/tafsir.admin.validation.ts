import { z } from "zod";
import { CONTENT_STATUSES } from "../../shared/content-status.js";

const statusSchema = z.enum(CONTENT_STATUSES);
const tafsirFieldsSchema = z.object({
  sourceKey: z.string().trim().min(1).max(200),
  surahNumber: z.number().int().min(1).max(114),
  ayahNumber: z.number().int().min(1).max(286),
  ayahNumbers: z.array(z.number().int().min(1).max(286)).min(1).max(286),
  sourceName: z.string().trim().min(1).max(300),
  author: z.string().trim().min(1).max(300),
  text: z.string().trim().min(1).max(100000),
}).strict();

export const createTafsirSchema = tafsirFieldsSchema.refine(
  (data) => data.ayahNumbers.includes(data.ayahNumber),
  { message: "ayahNumbers must include ayahNumber", path: ["ayahNumbers"] },
);
export const updateTafsirSchema = tafsirFieldsSchema.partial()
  .extend({ status: statusSchema.optional() })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided.",
  })
  .refine(
    (data) => !data.ayahNumbers || !data.ayahNumber || data.ayahNumbers.includes(data.ayahNumber),
    { message: "ayahNumbers must include ayahNumber", path: ["ayahNumbers"] },
  );

export const adminTafsirListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: statusSchema.optional(),
  surahNumber: z.coerce.number().int().min(1).max(114).optional(),
  sourceName: z.string().trim().max(300).optional(),
  search: z.string().trim().max(200).optional(),
});

export const adminTafsirIdParamsSchema = z.object({
  id: z.string().regex(/^[a-f0-9]{24}$/i, "Invalid MongoDB ID"),
});

export type CreateTafsirInput = z.infer<typeof createTafsirSchema>;
export type UpdateTafsirInput = z.infer<typeof updateTafsirSchema>;
export type AdminTafsirListQuery = z.infer<typeof adminTafsirListQuerySchema>;
