import type { Request, Response, NextFunction } from "express";

import { getAllCategories, getAllDuas, getDuaById } from "./dua.service.js";

import {
  getDuasQuerySchema,
  getDuaParamsSchema,
} from "./dua.validation.js";

export const getCategories = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const categories = await getAllCategories();

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

export const getDuas = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validation = getDuasQuerySchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: validation.error.issues,
      });
    }

    const result = await getAllDuas(validation.data);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getDua = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validation = getDuaParamsSchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid dua ID",
      });
    }

    const dua = await getDuaById(validation.data.id);

    if (!dua) {
      return res.status(404).json({
        success: false,
        message: "Dua not found",
      });
    }

    res.status(200).json({
      success: true,
      data: dua,
    });
  } catch (error) {
    next(error);
  }
};
