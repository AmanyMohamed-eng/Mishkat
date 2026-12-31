import { z } from "zod";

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
