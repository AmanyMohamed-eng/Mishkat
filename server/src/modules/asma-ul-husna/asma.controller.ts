import type { Request, Response, NextFunction } from "express";

import { getAllNames, getNameByOrder, searchNames } from "./asma.service.js";

import { asmaOrderSchema, searchAsmaSchema } from "./asma.validation.js";

export const getAsmaNames = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const result = await getAllNames(
      Number(req.query.page) || 1,
      Number(req.query.limit) || 99,
    );

    res.status(200).json({
      success: true,
      results: result.names.length,
      data: result.names,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getAsmaName = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = asmaOrderSchema.safeParse(req.params);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid name order",
        errors: validation.error.issues,
      });
      return;
    }

    const name = await getNameByOrder(validation.data.order);

    if (!name) {
      res.status(404).json({
        success: false,
        message: "Name not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: name,
    });
  } catch (error) {
    next(error);
  }
};

export const searchAsmaNames = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = searchAsmaSchema.safeParse({
      query: req.query.query,
      page: req.query.page,
      limit: req.query.limit,
    });

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid search parameters",
        errors: validation.error.issues,
      });
      return;
    }

    const result = await searchNames(
      validation.data.query,
      validation.data.page,
      validation.data.limit,
    );

    res.status(200).json({
      success: true,
      results: result.names.length,
      data: result.names,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};
