import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import * as service from "./azkar.service.js";
import { InvalidContentStatusTransitionError } from "./azkar.service.js";
import {
  createAzkarSchema,
  idParamSchema,
  listQuerySchema,
  updateAzkarSchema,
} from "./azkar.validation.js";

type Handler = (req: Request, res: Response) => Promise<unknown>;

// معالجة الأخطاء في مكان واحد
const handle =
  (fn: Handler) => async (req: Request, res: Response, next: NextFunction) => {
    try {
      await fn(req, res);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({
          message: "بيانات غير صالحة",
          errors: error.issues.map((i) => ({
            field: i.path.join("."),
            message: i.message,
          })),
        });
      }
      if (error instanceof InvalidContentStatusTransitionError) {
        return res.status(409).json({
          message: "انتقال حالة المحتوى غير مسموح",
          details: error.message,
        });
      }
      if ((error as { code?: number }).code === 11000) {
        return res
          .status(409)
          .json({ message: "فيه ذكر بنفس الترتيب في نفس القسم" });
      }
      next(error);
    }
  };

const notFound = (res: Response) =>
  res.status(404).json({ message: "الذكر غير موجود" });

// للمستخدمين: المنشور بس
export const listPublished = handle(async (req, res) => {
  const query = listQuerySchema.parse(req.query);
  res.json(await service.listAzkar({ ...query, status: "published" }));
});

export const getPublished = handle(async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const item = await service.getAzkarById(id, true);
  if (!item) return notFound(res);
  res.json(item);
});

// للأدمن
export const listAll = handle(async (req, res) => {
  res.json(await service.listAzkar(listQuerySchema.parse(req.query)));
});

export const getOne = handle(async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const item = await service.getAzkarById(id);
  if (!item) return notFound(res);
  res.json(item);
});

export const create = handle(async (req, res) => {
  const data = createAzkarSchema.parse(req.body);
  res.status(201).json(await service.createAzkar(data));
});

export const update = handle(async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const data = updateAzkarSchema.parse(req.body);
  const item = await service.updateAzkar(id, data);
  if (!item) return notFound(res);
  res.json(item);
});

export const remove = handle(async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  if (!(await service.deleteAzkar(id))) return notFound(res);
  res.status(204).send();
});
