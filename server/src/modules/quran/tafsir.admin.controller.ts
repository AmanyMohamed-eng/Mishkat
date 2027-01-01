import type { Request, Response, NextFunction } from "express";
import {
  adminTafsirIdParamsSchema,
  adminTafsirListQuerySchema,
  createTafsirSchema,
  updateTafsirSchema,
} from "./tafsir.admin.validation.js";
import * as service from "./tafsir.admin.service.js";
import { InvalidTafsirStatusTransitionError } from "./tafsir.admin.service.js";

const handleError = (error: unknown, res: Response, next: NextFunction) => {
  if (error instanceof InvalidTafsirStatusTransitionError) {
    return res.status(409).json({ success: false, message: error.message });
  }
  if (error instanceof Error && error.message === "INVALID_TAFSIR_AYAH_REFERENCES") {
    return res.status(400).json({ success: false, message: "Tafsir ayah references do not match existing Quran ayahs." });
  }
  if ((error as { code?: number })?.code === 11000) {
    return res.status(409).json({ success: false, message: "A tafsir record with this sourceKey already exists." });
  }
  return next(error);
};

const getId = (req: Request, res: Response): string | null => {
  const parsed = adminTafsirIdParamsSchema.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: "Invalid resource ID", errors: parsed.error.issues });
    return null;
  }
  return parsed.data.id;
};

export const adminListTafsirController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = adminTafsirListQuerySchema.safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid query", errors: parsed.error.issues });
    return res.status(200).json({ success: true, ...(await service.adminListTafsir(parsed.data)) });
  } catch (error) { return next(error); }
};

export const adminGetTafsirController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = getId(req, res);
    if (!id) return;
    const item = await service.adminGetTafsir(id);
    if (!item) return res.status(404).json({ success: false, message: "Tafsir not found." });
    return res.status(200).json({ success: true, data: item });
  } catch (error) { return next(error); }
};

export const createTafsirController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = createTafsirSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid tafsir data", errors: parsed.error.issues });
    return res.status(201).json({ success: true, data: await service.createTafsir(parsed.data) });
  } catch (error) { return handleError(error, res, next); }
};

export const updateTafsirController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = getId(req, res);
    if (!id) return;
    const parsed = updateTafsirSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid tafsir update", errors: parsed.error.issues });
    const item = await service.updateTafsir(id, parsed.data);
    if (!item) return res.status(404).json({ success: false, message: "Tafsir not found." });
    return res.status(200).json({ success: true, data: item });
  } catch (error) { return handleError(error, res, next); }
};

export const deleteTafsirController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = getId(req, res);
    if (!id) return;
    const item = await service.deleteTafsir(id);
    if (!item) return res.status(404).json({ success: false, message: "Tafsir not found." });
    return res.status(200).json({ success: true, message: "Tafsir deleted." });
  } catch (error) { return next(error); }
};
