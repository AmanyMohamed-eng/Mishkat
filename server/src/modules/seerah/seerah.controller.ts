import type { Request, Response, NextFunction } from "express";
import {
  getPeriodsQuerySchema,
  getEventsQuerySchema,
  seerahIdParamsSchema,
  seerahSlugParamsSchema,
  adminSeerahResourcesQuerySchema,
  adminSeerahEventsQuerySchema,
  createSeerahPeriodSchema,
  updateSeerahPeriodSchema,
  createSeerahEventSchema,
  updateSeerahEventSchema,
} from "./seerah.validation.js";
import {
  getAllPeriods,
  getPeriodBySlug,
  getAllEvents,
  getEventById,
  getEventBySlug,
  getEventsByPeriod,
  adminListSeerahPeriods,
  adminGetSeerahPeriod,
  createSeerahPeriod,
  updateSeerahPeriod,
  deleteSeerahPeriod,
  adminListSeerahEvents,
  adminGetSeerahEvent,
  createSeerahEvent,
  updateSeerahEvent,
  deleteSeerahEvent,
  SeerahResourceNotFoundError,
  SeerahResourceInUseError,
  InvalidSeerahStatusTransitionError,
} from "./seerah.service.js";

const respondError = (error: unknown, res: Response, next: NextFunction) => {
  if (error instanceof SeerahResourceNotFoundError) {
    return res.status(404).json({ success: false, message: error.message });
  }
  if (error instanceof SeerahResourceInUseError || error instanceof InvalidSeerahStatusTransitionError) {
    return res.status(409).json({ success: false, message: error.message });
  }
  if ((error as { code?: number })?.code === 11000) {
    return res.status(409).json({ success: false, message: "A record with a conflicting unique value already exists." });
  }
  return next(error);
};

const resourceId = (req: Request, res: Response) => {
  const parsed = seerahIdParamsSchema.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: "Invalid resource ID", errors: parsed.error.issues });
    return null;
  }
  return parsed.data.id;
};

export const getPeriods = async (req: Request, res: Response, next: NextFunction) => {
  try {
    getPeriodsQuerySchema.parse(req.query);
    const periods = await getAllPeriods();
    res.status(200).json({ success: true, count: periods.length, data: periods });
  } catch (error) {
    next(error);
  }
};

export const getPeriodDetails = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = seerahSlugParamsSchema.parse(req.params);
    const period = await getPeriodBySlug(slug);
    if (!period) return res.status(404).json({ success: false, message: "Seerah period not found." });
    res.status(200).json({ success: true, data: period });
  } catch (error) {
    next(error);
  }
};

export const getEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const filters = getEventsQuerySchema.parse(req.query);
    res.status(200).json({ success: true, ...(await getAllEvents(filters)) });
  } catch (error) {
    next(error);
  }
};

export const getEventDetails = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = seerahIdParamsSchema.safeParse(req.params);
    if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid event ID" });
    const event = await getEventById(parsed.data.id);
    if (!event) return res.status(404).json({ success: false, message: "Seerah event not found." });
    res.status(200).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

export const getEventDetailsBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = seerahSlugParamsSchema.parse(req.params);
    const event = await getEventBySlug(slug);
    if (!event) return res.status(404).json({ success: false, message: "Seerah event not found." });
    res.status(200).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

export const getPeriodEvents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = seerahSlugParamsSchema.parse(req.params);
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? 20 : Number(req.query.limit);
    if (!Number.isInteger(page) || !Number.isInteger(limit) || page < 1 || limit < 1 || limit > 100) {
      return res.status(400).json({ success: false, message: "Invalid pagination parameters." });
    }
    const result = await getEventsByPeriod(slug, page, limit);
    if (!result) return res.status(404).json({ success: false, message: "Seerah period not found." });
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const adminListSeerahPeriodsController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = adminSeerahResourcesQuerySchema.safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid query", errors: parsed.error.issues });
    res.status(200).json({ success: true, ...(await adminListSeerahPeriods(parsed.data)) });
  } catch (error) {
    next(error);
  }
};

export const adminGetSeerahPeriodController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = resourceId(req, res);
    if (!id) return;
    const item = await adminGetSeerahPeriod(id);
    if (!item) return res.status(404).json({ success: false, message: "Seerah period not found." });
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

export const createSeerahPeriodController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = createSeerahPeriodSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid period data", errors: parsed.error.issues });
    res.status(201).json({ success: true, data: await createSeerahPeriod(parsed.data) });
  } catch (error) {
    respondError(error, res, next);
  }
};

export const updateSeerahPeriodController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = resourceId(req, res);
    if (!id) return;
    const parsed = updateSeerahPeriodSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid period update", errors: parsed.error.issues });
    const item = await updateSeerahPeriod(id, parsed.data);
    if (!item) return res.status(404).json({ success: false, message: "Seerah period not found." });
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    respondError(error, res, next);
  }
};

export const deleteSeerahPeriodController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = resourceId(req, res);
    if (!id) return;
    const item = await deleteSeerahPeriod(id);
    if (!item) return res.status(404).json({ success: false, message: "Seerah period not found." });
    res.status(200).json({ success: true, message: "Seerah period deleted." });
  } catch (error) {
    respondError(error, res, next);
  }
};

export const adminListSeerahEventsController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = adminSeerahEventsQuerySchema.safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid query", errors: parsed.error.issues });
    res.status(200).json({ success: true, ...(await adminListSeerahEvents(parsed.data)) });
  } catch (error) {
    next(error);
  }
};

export const adminGetSeerahEventController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = resourceId(req, res);
    if (!id) return;
    const item = await adminGetSeerahEvent(id);
    if (!item) return res.status(404).json({ success: false, message: "Seerah event not found." });
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

export const createSeerahEventController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parsed = createSeerahEventSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid event data", errors: parsed.error.issues });
    res.status(201).json({ success: true, data: await createSeerahEvent(parsed.data) });
  } catch (error) {
    respondError(error, res, next);
  }
};

export const updateSeerahEventController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = resourceId(req, res);
    if (!id) return;
    const parsed = updateSeerahEventSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: "Invalid event update", errors: parsed.error.issues });
    const item = await updateSeerahEvent(id, parsed.data);
    if (!item) return res.status(404).json({ success: false, message: "Seerah event not found." });
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    respondError(error, res, next);
  }
};

export const deleteSeerahEventController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = resourceId(req, res);
    if (!id) return;
    const item = await deleteSeerahEvent(id);
    if (!item) return res.status(404).json({ success: false, message: "Seerah event not found." });
    res.status(200).json({ success: true, message: "Seerah event deleted." });
  } catch (error) {
    respondError(error, res, next);
  }
};
