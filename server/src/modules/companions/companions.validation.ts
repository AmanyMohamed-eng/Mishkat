import { z } from "zod";

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const companionListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),

  q: z.string().trim().max(150).optional(),

  gender: z.enum(["male", "female"]).optional(),

  category: z.string().trim().min(1).max(100).optional(),
});

export const slugParamsSchema = z.object({
  slug: z.string().trim().min(1).max(150),
});

export const companionIdParamsSchema = z.object({
  id: z.string().regex(objectIdRegex, "Invalid companion ID"),
});

export const categoryParamsSchema = z.object({
  slug: z.string().trim().min(1).max(150),
});

export const categoryListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});
