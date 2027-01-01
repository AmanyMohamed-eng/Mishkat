import type { Request, Response, NextFunction } from "express";
import {
  adminIdParamsSchema, adminListQuerySchema, adminCompanionQuerySchema, adminEventQuerySchema,
  createCompanionSchema, updateCompanionSchema, createCompanionCategorySchema, updateCompanionCategorySchema,
  createCompanionEventSchema, updateCompanionEventSchema,
} from "./companions.admin.validation.js";
import * as service from "./companions.admin.service.js";
import {
  CompanionNotFoundError, CompanionResourceInUseError, InvalidCompanionStatusTransitionError,
} from "./companions.admin.service.js";

const handleError = (error: unknown, res: Response, next: NextFunction) => {
  if (error instanceof CompanionNotFoundError) return res.status(404).json({ success: false, message: error.message });
  if (error instanceof CompanionResourceInUseError || error instanceof InvalidCompanionStatusTransitionError) {
    return res.status(409).json({ success: false, message: error.message });
  }
  if ((error as { code?: number })?.code === 11000) {
    return res.status(409).json({ success: false, message: "A record with a conflicting unique value already exists." });
  }
  return next(error);
};
const idFrom = (req: Request, res: Response) => {
  const parsed = adminIdParamsSchema.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: "Invalid resource ID", errors: parsed.error.issues });
    return null;
  }
  return parsed.data.id;
};
const listHandler = (schema: typeof adminListQuerySchema | typeof adminCompanionQuerySchema | typeof adminEventQuerySchema, action: (filters: any) => Promise<any>) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = schema.safeParse(req.query);
      if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid query", errors: parsed.error.issues });
      return res.status(200).json({ success: true, ...(await action(parsed.data)) });
    } catch (error) { return next(error); }
  };
const getHandler = (action: (id: string) => Promise<any>, label: string) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = idFrom(req, res);
      if (!id) return;
      const item = await action(id);
      if (!item) return res.status(404).json({ success: false, message: `${label} not found.` });
      return res.status(200).json({ success: true, data: item });
    } catch (error) { return next(error); }
  };
const createHandler = (schema: any, action: (data: any) => Promise<any>, label: string) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ success: false, message: `Invalid ${label} data`, errors: parsed.error.issues });
      return res.status(201).json({ success: true, data: await action(parsed.data) });
    } catch (error) { return handleError(error, res, next); }
  };
const updateHandler = (schema: any, action: (id: string, data: any) => Promise<any>, label: string) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = idFrom(req, res);
      if (!id) return;
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) return res.status(400).json({ success: false, message: `Invalid ${label} update`, errors: parsed.error.issues });
      const item = await action(id, parsed.data);
      if (!item) return res.status(404).json({ success: false, message: `${label} not found.` });
      return res.status(200).json({ success: true, data: item });
    } catch (error) { return handleError(error, res, next); }
  };
const deleteHandler = (action: (id: string) => Promise<any>, label: string) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = idFrom(req, res);
      if (!id) return;
      const item = await action(id);
      if (!item) return res.status(404).json({ success: false, message: `${label} not found.` });
      return res.status(200).json({ success: true, message: `${label} deleted.` });
    } catch (error) { return handleError(error, res, next); }
  };

export const listCompanionsAdmin = listHandler(adminCompanionQuerySchema, service.adminListCompanions);
export const getCompanionAdmin = getHandler(service.adminGetCompanion, "Companion");
export const createCompanionAdmin = createHandler(createCompanionSchema, service.createCompanion, "companion");
export const updateCompanionAdmin = updateHandler(updateCompanionSchema, service.updateCompanion, "Companion");
export const deleteCompanionAdmin = deleteHandler(service.deleteCompanion, "Companion");

export const listCategoriesAdmin = listHandler(adminListQuerySchema, service.adminListCategories);
export const getCategoryAdmin = getHandler(service.adminGetCategory, "Category");
export const createCategoryAdmin = createHandler(createCompanionCategorySchema, service.createCategory, "category");
export const updateCategoryAdmin = updateHandler(updateCompanionCategorySchema, service.updateCategory, "Category");
export const deleteCategoryAdmin = deleteHandler(service.deleteCategory, "Category");

export const listEventsAdmin = listHandler(adminEventQuerySchema, service.adminListEvents);
export const getEventAdmin = getHandler(service.adminGetEvent, "Companion event");
export const createEventAdmin = createHandler(createCompanionEventSchema, service.createEvent, "event");
export const updateEventAdmin = updateHandler(updateCompanionEventSchema, service.updateEvent, "Companion event");
export const deleteEventAdmin = deleteHandler(service.deleteEvent, "Companion event");
