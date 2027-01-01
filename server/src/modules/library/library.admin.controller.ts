import type { Request, Response, NextFunction } from "express";
import {
  adminLibraryIdParamsSchema,
  adminLibraryListQuerySchema,
  createLibraryItemSchema,
  updateLibraryItemSchema,
} from "./library.admin.validation.js";
import * as service from "./library.admin.service.js";
import {
  InvalidLibraryStatusTransitionError,
  type LibraryType,
} from "./library.admin.service.js";

const handleError = (error: unknown, res: Response, next: NextFunction) => {
  if (error instanceof InvalidLibraryStatusTransitionError) {
    return res.status(409).json({ success: false, message: error.message });
  }
  if ((error as { code?: number })?.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A record with this slug already exists in this library section.",
    });
  }
  return next(error);
};

const getId = (req: Request, res: Response): string | null => {
  const parsed = adminLibraryIdParamsSchema.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      message: "Invalid resource ID",
      errors: parsed.error.issues,
    });
    return null;
  }
  return parsed.data.id;
};

export const createLibraryAdminHandlers = (type: LibraryType) => ({
  list: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = adminLibraryListQuerySchema.safeParse(req.query);
      if (!parsed.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid query",
          errors: parsed.error.issues,
        });
      }
      const result = await service.adminListLibraryItems(type, parsed.data);
      return res.status(200).json({ success: true, ...result });
    } catch (error) {
      return next(error);
    }
  },

  get: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = getId(req, res);
      if (!id) return;
      const item = await service.adminGetLibraryItem(type, id);
      if (!item) {
        return res.status(404).json({ success: false, message: "Library item not found." });
      }
      return res.status(200).json({ success: true, data: item });
    } catch (error) {
      return next(error);
    }
  },

  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = createLibraryItemSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid library item data",
          errors: parsed.error.issues,
        });
      }
      const item = await service.createLibraryItem(type, parsed.data);
      return res.status(201).json({ success: true, data: item });
    } catch (error) {
      return handleError(error, res, next);
    }
  },

  update: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = getId(req, res);
      if (!id) return;
      const parsed = updateLibraryItemSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          success: false,
          message: "Invalid library item update",
          errors: parsed.error.issues,
        });
      }
      const item = await service.updateLibraryItem(type, id, parsed.data);
      if (!item) {
        return res.status(404).json({ success: false, message: "Library item not found." });
      }
      return res.status(200).json({ success: true, data: item });
    } catch (error) {
      return handleError(error, res, next);
    }
  },

  delete: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = getId(req, res);
      if (!id) return;
      const item = await service.deleteLibraryItem(type, id);
      if (!item) {
        return res.status(404).json({ success: false, message: "Library item not found." });
      }
      return res.status(200).json({ success: true, message: "Library item deleted." });
    } catch (error) {
      return next(error);
    }
  },
});
