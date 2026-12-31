import type { Request, Response, NextFunction } from "express";

import {
  companionListQuerySchema,
  slugParamsSchema,
  categoryListQuerySchema,
} from "./companions.validation.js";

import * as companionsService from "./companions.service.js";

const sendError = (res: Response, status: number, message: string) => {
  return res.status(status).json({
    success: false,
    message,
  });
};

export const getCompanions = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = companionListQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      return sendError(res, 400, "Invalid query parameters");
    }

    const result = await companionsService.getAllCompanions(parsed.data);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getCompanionDetails = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = slugParamsSchema.safeParse(req.params);

    if (!parsed.success) {
      return sendError(res, 400, "Invalid companion slug");
    }

    const companion = await companionsService.getCompanionBySlug(
      parsed.data.slug,
    );

    if (!companion) {
      return sendError(res, 404, "Companion not found");
    }

    return res.status(200).json({
      success: true,
      data: companion,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = categoryListQuerySchema.safeParse(req.query);

    if (!parsed.success) {
      return sendError(res, 400, "Invalid pagination parameters");
    }

    const result = await companionsService.getAllCategories(
      parsed.data.page,
      parsed.data.limit,
    );

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategoryDetails = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = slugParamsSchema.safeParse(req.params);

    if (!parsed.success) {
      return sendError(res, 400, "Invalid category slug");
    }

    const category = await companionsService.getCategoryBySlug(
      parsed.data.slug,
    );

    if (!category) {
      return sendError(res, 404, "Category not found");
    }

    return res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategoryCompanions = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const params = slugParamsSchema.safeParse(req.params);
    const query = categoryListQuerySchema.safeParse(req.query);

    if (!params.success || !query.success) {
      return sendError(res, 400, "Invalid request parameters");
    }

    const result = await companionsService.getCompanionsByCategory(
      params.data.slug,
      query.data.page,
      query.data.limit,
    );

    if (!result) {
      return sendError(res, 404, "Category not found");
    }

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getCompanionEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = slugParamsSchema.safeParse(req.params);

    if (!parsed.success) {
      return sendError(res, 400, "Invalid companion slug");
    }

    const events = await companionsService.getCompanionEvents(parsed.data.slug);

    if (!events) {
      return sendError(res, 404, "Companion not found");
    }

    return res.status(200).json({
      success: true,
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

export const getRelatedCompanions = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = slugParamsSchema.safeParse(req.params);

    if (!parsed.success) {
      return sendError(res, 400, "Invalid companion slug");
    }

    const related = await companionsService.getRelatedCompanions(
      parsed.data.slug,
    );

    if (!related) {
      return sendError(res, 404, "Companion not found");
    }

    return res.status(200).json({
      success: true,
      data: related,
    });
  } catch (error) {
    next(error);
  }
};
