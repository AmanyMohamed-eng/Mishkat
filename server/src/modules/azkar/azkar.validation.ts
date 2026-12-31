import { z } from "zod";

export const AZKAR_CATEGORIES = [
  "morning",
  "evening",
  "after-prayer",
  "sleep",
  "waking-up",
  "general",
] as const;

export const AZKAR_STATUSES = ["draft", "published"] as const;

export type AzkarCategory = (typeof AZKAR_CATEGORIES)[number];

const fields = z.object({
  order: z.number().int().positive(),
  category: z.enum(AZKAR_CATEGORIES),
  title: z.string().trim().min(1).max(200),
  text: z.string().trim().min(1),
  repeatCount: z.number().int().positive(),
  audioUrl: z.string().trim().min(1).nullable(),
  reference: z.object({ title: z.string().trim().min(1) }),
  status: z.enum(AZKAR_STATUSES),
});

export const createAzkarSchema = fields
  .extend({
    repeatCount: fields.shape.repeatCount.default(1),
    audioUrl: fields.shape.audioUrl.default(null),
    status: fields.shape.status.default("draft"),
  })
  .strict();

export const updateAzkarSchema = fields
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "لازم تبعت حقل واحد على الأقل",
  });

export const listQuerySchema = z.object({
  category: z.enum(AZKAR_CATEGORIES).optional(),
  status: z.enum(AZKAR_STATUSES).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(50),
});

export const idParamSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, "id غير صالح"),
});

// شكل ملف azkar-source.json
export const seedSourceSchema = z
  .array(
    z.object({
      category: z.string().trim(),
      array: z.array(
        z.object({
          id: z.coerce.number().int().positive(),
          text: z.string().trim().min(1),
          count: z.coerce.number().int().positive().default(1),
          audio: z.string().nullish(),
        }),
      ),
    }),
  )
  .min(1);

export type CreateAzkarInput = z.infer<typeof createAzkarSchema>;
export type UpdateAzkarInput = z.infer<typeof updateAzkarSchema>;
export type ListQuery = z.infer<typeof listQuerySchema>;
