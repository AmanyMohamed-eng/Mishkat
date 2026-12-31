import type { Request, Response, NextFunction } from "express";

import {
  getPeriodsQuerySchema,
  getEventsQuerySchema,
  seerahIdParamsSchema,
  seerahSlugParamsSchema,
} from "./seerah.validation.js";

import {
  getAllPeriods,
  getPeriodBySlug,
  getAllEvents,
  getEventById,
  getEventBySlug,
  getEventsByPeriod,
} from "./seerah.service.js";

export const getPeriods = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    getPeriodsQuerySchema.parse(_req.query);

    const periods = await getAllPeriods();

    res.status(200).json({
      success: true,
      count: periods.length,
      data: periods,
    });
  } catch (error) {
    next(error);
  }
};

export const getPeriodDetails = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { slug } = seerahSlugParamsSchema.parse(req.params);
    const period = await getPeriodBySlug(slug);

    if (!period) {
      return res.status(404).json({
        success: false,
        message: "Seerah period not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: period,
    });
  } catch (error) {
    next(error);
  }
};

export const getEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const filters = getEventsQuerySchema.parse(req.query);
    const result = await getAllEvents(filters);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getEventDetails = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = seerahIdParamsSchema.parse(req.params);
    const event = await getEventById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Seerah event not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

export const getEventDetailsBySlug = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { slug } = seerahSlugParamsSchema.parse(req.params);
    const event = await getEventBySlug(slug);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: "Seerah event not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

export const getPeriodEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { slug } = seerahSlugParamsSchema.parse(req.params);

    const page = zNumber(req.query.page, 1);
    const limit = zNumber(req.query.limit, 20);

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination parameters.",
      });
    }

    const result = await getEventsByPeriod(slug, page, limit);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Seerah period not found.",
      });
    }

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

function zNumber(value: unknown, fallback: number): number {
  if (value === undefined) return fallback;
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : NaN;
}
