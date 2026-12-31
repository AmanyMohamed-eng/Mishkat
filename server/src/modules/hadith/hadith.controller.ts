import type { Request, Response, NextFunction } from "express";

import {
  getAllHadith,
  getAllHadithBooks,
  getAllHadithCategories,
  getHadithById,
} from "./hadith.service.js";

import {
  getHadithQuerySchema,
  getHadithParamsSchema,
} from "./hadith.validation.js";

export const getCategories = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const categories = await getAllHadithCategories();

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

export const getBooks = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const books = await getAllHadithBooks();

    res.status(200).json({
      success: true,
      data: books,
    });
  } catch (error) {
    next(error);
  }
};

export const getHadithList = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validation = getHadithQuerySchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: validation.error.issues,
      });
    }

    const result = await getAllHadith(validation.data);

    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    next(error);
  }
};

export const getHadithDetails = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validation = getHadithParamsSchema.safeParse(req.params);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid hadith ID",
      });
    }

    const hadith = await getHadithById(validation.data.id);

    if (!hadith) {
      return res.status(404).json({
        success: false,
        message: "Hadith not found",
      });
    }

    res.status(200).json({
      success: true,
      data: hadith,
    });
  } catch (error) {
    next(error);
  }
};
