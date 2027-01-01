import type { Request, Response, NextFunction } from "express";
import {
  adminAsmaIdParamsSchema,
  adminAsmaListQuerySchema,
  createAsmaNameSchema,
  updateAsmaNameSchema,
} from "./asma.admin.validation.js";
import * as service from "./asma.admin.service.js";
import { InvalidAsmaStatusTransitionError } from "./asma.admin.service.js";

const handleError = (error: unknown, res: Response, next: NextFunction) => {
  if (error instanceof InvalidAsmaStatusTransitionError) {
    return res.status(409).json({ success: false, message: error.message });
  }
  if ((error as { code?: number })?.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A name with this order already exists.",
    });
  }
  return next(error);
};

const getId = (req: Request, res: Response): string | null => {
  const parsed = adminAsmaIdParamsSchema.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: "Invalid resource ID", errors: parsed.error.issues });
    return null;
  }
  return parsed.data.id;
};

export const adminListAsmaNamesController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = adminAsmaListQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: "Invalid query", errors: parsed.error.issues });
    }
    return res.status(200).json({ success: true, ...(await service.adminListAsmaNames(parsed.data)) });
  } catch (error) { return next(error); }
};

export const adminGetAsmaNameController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = getId(req, res);
    if (!id) return;
    const item = await service.adminGetAsmaName(id);
    if (!item) return res.status(404).json({ success: false, message: "Name not found." });
    return res.status(200).json({ success: true, data: item });
  } catch (error) { return next(error); }
};

export const createAsmaNameController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = createAsmaNameSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: "Invalid name data", errors: parsed.error.issues });
    }
    return res.status(201).json({ success: true, data: await service.createAsmaName(parsed.data) });
  } catch (error) { return handleError(error, res, next); }
};

export const updateAsmaNameController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = getId(req, res);
    if (!id) return;
    const parsed = updateAsmaNameSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: "Invalid name update", errors: parsed.error.issues });
    }
    const item = await service.updateAsmaName(id, parsed.data);
    if (!item) return res.status(404).json({ success: false, message: "Name not found." });
    return res.status(200).json({ success: true, data: item });
  } catch (error) { return handleError(error, res, next); }
};

export const deleteAsmaNameController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = getId(req, res);
    if (!id) return;
    const item = await service.deleteAsmaName(id);
    if (!item) return res.status(404).json({ success: false, message: "Name not found." });
    return res.status(200).json({ success: true, message: "Name deleted." });
  } catch (error) { return next(error); }
};
