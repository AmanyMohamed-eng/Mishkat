import type { Request, Response, NextFunction } from "express";

import {
  getAllHadith,
  getAllHadithBooks,
  getAllHadithCategories,
  getHadithById,\n  adminListHadith, adminGetHadith, createHadith, updateHadith, deleteHadith,\n  adminListHadithCategories, adminGetHadithCategory, createHadithCategory, updateHadithCategory, deleteHadithCategory,\n  adminListHadithBooks, adminGetHadithBook, createHadithBook, updateHadithBook, deleteHadithBook,\n  HadithResourceNotFoundError, HadithResourceInUseError, InvalidHadithStatusTransitionError,
} from "./hadith.service.js";

import {
  getHadithQuerySchema,
  getHadithParamsSchema, adminHadithQuerySchema, createHadithSchema, updateHadithSchema,\n  adminHadithResourcesQuerySchema, createHadithCategorySchema, updateHadithCategorySchema,\n  createHadithBookSchema, updateHadithBookSchema,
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


const respondError = (error: unknown, res: Response, next: NextFunction) => {
  if (error instanceof HadithResourceNotFoundError) return res.status(404).json({ success: false, message: error.message });
  if (error instanceof HadithResourceInUseError || error instanceof InvalidHadithStatusTransitionError) return res.status(409).json({ success: false, message: error.message });
  if ((error as { code?: number })?.code === 11000) return res.status(409).json({ success: false, message: "A record with a conflicting unique value already exists." });
  return next(error);
};

const resourceId = (req: Request, res: Response) => {
  const parsed = getHadithParamsSchema.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ success: false, message: "Invalid resource ID", errors: parsed.error.issues });
    return null;
  }
  return parsed.data.id;
};

export const adminListHadithController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const p = adminHadithQuerySchema.safeParse(req.query);
    if (!p.success) return res.status(400).json({ success: false, message: "Invalid query", errors: p.error.issues });
    res.status(200).json({ success: true, ...(await adminListHadith(p.data)) });
  } catch (e) { next(e); }
};
export const adminGetHadithController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = resourceId(req, res); if (!id) return;
    const item = await adminGetHadith(id);
    if (!item) return res.status(404).json({ success: false, message: "Hadith not found" });
    res.status(200).json({ success: true, data: item });
  } catch (e) { next(e); }
};
export const createHadithController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const p = createHadithSchema.safeParse(req.body);
    if (!p.success) return res.status(400).json({ success: false, message: "Invalid hadith data", errors: p.error.issues });
    res.status(201).json({ success: true, data: await createHadith(p.data) });
  } catch (e) { respondError(e, res, next); }
};
export const updateHadithController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = resourceId(req, res); if (!id) return;
    const p = updateHadithSchema.safeParse(req.body);
    if (!p.success) return res.status(400).json({ success: false, message: "Invalid hadith update", errors: p.error.issues });
    const item = await updateHadith(id, p.data);
    if (!item) return res.status(404).json({ success: false, message: "Hadith not found" });
    res.status(200).json({ success: true, data: item });
  } catch (e) { respondError(e, res, next); }
};
export const deleteHadithController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = resourceId(req, res); if (!id) return;
    const item = await deleteHadith(id);
    if (!item) return res.status(404).json({ success: false, message: "Hadith not found" });
    res.status(200).json({ success: true, message: "Hadith deleted" });
  } catch (e) { next(e); }
};

const resourceControllers = (resource: "category" | "book") => {
  const isCategory = resource === "category";
  const list = isCategory ? adminListHadithCategories : adminListHadithBooks;
  const get = isCategory ? adminGetHadithCategory : adminGetHadithBook;
  const create = isCategory ? createHadithCategory : createHadithBook;
  const update = isCategory ? updateHadithCategory : updateHadithBook;
  const remove = isCategory ? deleteHadithCategory : deleteHadithBook;
  const createSchema = isCategory ? createHadithCategorySchema : createHadithBookSchema;
  const updateSchema = isCategory ? updateHadithCategorySchema : updateHadithBookSchema;
  return {
    list: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const p = adminHadithResourcesQuerySchema.safeParse(req.query);
        if (!p.success) return res.status(400).json({ success: false, errors: p.error.issues });
        res.status(200).json({ success: true, ...(await list(p.data)) });
      } catch (e) { next(e); }
    },
    get: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = resourceId(req, res); if (!id) return;
        const item = await get(id);
        if (!item) return res.status(404).json({ success: false, message: "Record not found" });
        res.status(200).json({ success: true, data: item });
      } catch (e) { next(e); }
    },
    create: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const p = createSchema.safeParse(req.body);
        if (!p.success) return res.status(400).json({ success: false, errors: p.error.issues });
        res.status(201).json({ success: true, data: await create(p.data as never) });
      } catch (e) { respondError(e, res, next); }
    },
    update: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = resourceId(req, res); if (!id) return;
        const p = updateSchema.safeParse(req.body);
        if (!p.success) return res.status(400).json({ success: false, errors: p.error.issues });
        const item = await update(id, p.data as never);
        if (!item) return res.status(404).json({ success: false, message: "Record not found" });
        res.status(200).json({ success: true, data: item });
      } catch (e) { respondError(e, res, next); }
    },
    delete: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const id = resourceId(req, res); if (!id) return;
        const item = await remove(id);
        if (!item) return res.status(404).json({ success: false, message: "Record not found" });
        res.status(200).json({ success: true, message: "Record deleted" });
      } catch (e) { respondError(e, res, next); }
    },
  };
};

const categoryControllers = resourceControllers("category");
const bookControllers = resourceControllers("book");
export const adminListHadithCategoriesController = categoryControllers.list;
export const adminGetHadithCategoryController = categoryControllers.get;
export const createHadithCategoryController = categoryControllers.create;
export const updateHadithCategoryController = categoryControllers.update;
export const deleteHadithCategoryController = categoryControllers.delete;
export const adminListHadithBooksController = bookControllers.list;
export const adminGetHadithBookController = bookControllers.get;
export const createHadithBookController = bookControllers.create;
export const updateHadithBookController = bookControllers.update;
export const deleteHadithBookController = bookControllers.delete;
