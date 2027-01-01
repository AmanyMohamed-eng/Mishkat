import type { Request, Response, NextFunction } from "express";
import {
  getAllCategories,
  getAllDuas,
  getDuaById,
  adminListDuas,
  adminGetDua,
  createDua as createDuaService,
  updateDua as updateDuaService,
  deleteDua as deleteDuaService,
  InvalidDuaStatusTransitionError,
  DuaCategoryNotFoundError,
  adminListDuaCategories,
  adminGetDuaCategory,
  createDuaCategory as createDuaCategoryService,
  updateDuaCategory as updateDuaCategoryService,
  deleteDuaCategory as deleteDuaCategoryService,
  DuaCategoryInUseError,
  InvalidDuaCategoryStatusTransitionError,
} from "./dua.service.js";
import {
  getDuasQuerySchema,
  getDuaParamsSchema,
  adminDuasQuerySchema,
  createDuaSchema,
  updateDuaSchema,
  adminDuaCategoriesQuerySchema,
  createDuaCategorySchema,
  updateDuaCategorySchema,
} from "./dua.validation.js";

const handleError = (error: unknown, res: Response, next: NextFunction) => {
  if (error instanceof InvalidDuaStatusTransitionError) {
    return res.status(409).json({
      success: false,
      message: "Content status transition is not allowed.",
      details: error.message,
    });
  }

  if (error instanceof DuaCategoryInUseError) {\n    return res.status(409).json({ success: false, message: error.message });\n  }\n\n  if (error instanceof InvalidDuaCategoryStatusTransitionError) {\n    return res.status(409).json({ success: false, message: error.message });\n  }\n\n  if (error instanceof DuaCategoryNotFoundError) {
    return res.status(404).json({
      success: false,
      message: "Dua category not found.",
    });
  }

  if ((error as { code?: number })?.code === 11000) {
    return res.status(409).json({
      success: false,
      message: "A dua with a conflicting unique value already exists.",
    });
  }

  return next(error);
};

export const getCategories = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const categories = await getAllCategories();
    res.status(200).json({ success: true, data: categories });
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
    res.status(200).json({ success: true, ...result });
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
      return res.status(400).json({ success: false, message: "Invalid dua ID" });
    }

    const dua = await getDuaById(validation.data.id);
    if (!dua) {
      return res.status(404).json({ success: false, message: "Dua not found" });
    }

    res.status(200).json({ success: true, data: dua });
  } catch (error) {
    next(error);
  }
};

export const adminListDuasController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validation = adminDuasQuerySchema.safeParse(req.query);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: validation.error.issues,
      });
    }

    const result = await adminListDuas(validation.data);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const adminGetDuaController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validation = getDuaParamsSchema.safeParse(req.params);
    if (!validation.success) {
      return res.status(400).json({ success: false, message: "Invalid dua ID" });
    }

    const dua = await adminGetDua(validation.data.id);
    if (!dua) {
      return res.status(404).json({ success: false, message: "Dua not found" });
    }

    res.status(200).json({ success: true, data: dua });
  } catch (error) {
    next(error);
  }
};

export const createDuaController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validation = createDuaSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid dua data",
        errors: validation.error.issues,
      });
    }

    const dua = await createDuaService(validation.data);
    res.status(201).json({ success: true, data: dua });
  } catch (error) {
    handleError(error, res, next);
  }
};

export const updateDuaController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const params = getDuaParamsSchema.safeParse(req.params);
    const validation = updateDuaSchema.safeParse(req.body);

    if (!params.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid dua ID",
        errors: params.error.issues,
      });
    }

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid dua update data",
        errors: validation.error.issues,
      });
    }

    const dua = await updateDuaService(params.data.id, validation.data);
    if (!dua) {
      return res.status(404).json({ success: false, message: "Dua not found" });
    }

    res.status(200).json({ success: true, data: dua });
  } catch (error) {
    handleError(error, res, next);
  }
};

export const deleteDuaController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const params = getDuaParamsSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({ success: false, message: "Invalid dua ID" });
    }

    const dua = await deleteDuaService(params.data.id);
    if (!dua) {
      return res.status(404).json({ success: false, message: "Dua not found" });
    }

    res.status(200).json({ success: true, message: "Dua deleted successfully." });
  } catch (error) {
    next(error);
  }
};


export const adminListDuaCategoriesController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validation = adminDuaCategoriesQuerySchema.safeParse(req.query);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid category query parameters",
        errors: validation.error.issues,
      });
    }
    const result = await adminListDuaCategories(validation.data);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const adminGetDuaCategoryController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const params = getDuaParamsSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({ success: false, message: "Invalid category ID" });
    }
    const category = await adminGetDuaCategory(params.data.id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    res.status(200).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

export const createDuaCategoryController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const validation = createDuaCategorySchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid category data",
        errors: validation.error.issues,
      });
    }
    const category = await createDuaCategoryService(validation.data);
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    handleError(error, res, next);
  }
};

export const updateDuaCategoryController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const params = getDuaParamsSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({ success: false, message: "Invalid category ID" });
    }
    const validation = updateDuaCategorySchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid category update data",
        errors: validation.error.issues,
      });
    }
    const category = await updateDuaCategoryService(params.data.id, validation.data);
    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    res.status(200).json({ success: true, data: category });
  } catch (error) {
    handleError(error, res, next);
  }
};

export const deleteDuaCategoryController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const params = getDuaParamsSchema.safeParse(req.params);
    if (!params.success) {
      return res.status(400).json({ success: false, message: "Invalid category ID" });
    }
    const category = await deleteDuaCategoryService(params.data.id);
    if (!category) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    res.status(200).json({ success: true, message: "Category deleted successfully." });
  } catch (error) {
    handleError(error, res, next);
  }
};
