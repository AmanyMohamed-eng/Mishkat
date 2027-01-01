import Hadith from "./models/hadith.model.js";
import HadithCategory from "./models/hadith-category.model.js";
import HadithBook from "./models/hadith-book.model.js";
import { CONTENT_STATUSES, canTransitionContentStatus, type ContentStatus } from "../../shared/content-status.js";
import type { AdminHadithQuery, CreateHadithInput, UpdateHadithInput, CreateHadithCategoryInput, UpdateHadithCategoryInput, CreateHadithBookInput, UpdateHadithBookInput, AdminHadithResourcesQuery } from "./hadith.validation.js";

interface HadithFilters {
  page?: number;
  limit?: number;
  category?: string;
  type?: "nabawi" | "qudsi";
  grade?: "sahih" | "hasan" | "daif" | "mawdu";
  search?: string;
}

export const getAllHadithCategories = async () => {
  return HadithCategory.find({
    status: "published",
  })
    .sort({ order: 1 })
    .lean();
};

export const getAllHadithBooks = async () => {
  return HadithBook.find({
    status: "published",
  })
    .sort({ order: 1 })
    .lean();
};

export const getAllHadith = async (filters: HadithFilters) => {
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 20;

  const query: Record<string, unknown> = {
    status: "published",
  };

  if (filters.type) {
    query.hadithType = filters.type;
  }

  if (filters.grade) {
    query.primaryGrade = filters.grade;
  }

  if (filters.category) {
    const category = await HadithCategory.findOne({
      slug: filters.category,
      status: "published",
    })
      .select("_id")
      .lean();

    if (!category) {
      return {
        data: [],
        pagination: {
          page,
          limit,
          total: 0,
          totalPages: 0,
        },
      };
    }

    query.category = category._id;
  }

  if (filters.search) {
    query.$text = {
      $search: filters.search,
    };
  }

  const [data, total] = await Promise.all([
    Hadith.find(query)
      .populate("category", "nameArabic nameEnglish slug")
      .populate("narrations.book", "nameArabic nameEnglish slug")
      .sort({ order: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Hadith.countDocuments(query),
  ]);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getHadithById = async (id: string) => {
  return Hadith.findOne({
    _id: id,
    status: "published",
  })
    .populate("category", "nameArabic nameEnglish slug")
    .populate("narrations.book", "nameArabic nameEnglish author slug")
    .lean();
};

export const getHadithByCategory = async (
  slug: string,
  page = 1,
  limit = 20,
) => {
  return getAllHadith({
    category: slug,
    page,
    limit,
  });
};


export class HadithResourceNotFoundError extends Error {}
export class HadithResourceInUseError extends Error {}
export class InvalidHadithStatusTransitionError extends Error {
  constructor(current: string, next: string) {
    super(`Cannot change content status from "${current}" to "${next}".`);
  }
}

const assertTransition = (current: string, next: ContentStatus) => {
  if (!CONTENT_STATUSES.includes(current as ContentStatus) ||
      !canTransitionContentStatus(current as ContentStatus, next)) {
    throw new InvalidHadithStatusTransitionError(current, next);
  }
};

const adminListResource = async (Model: any, filters: AdminHadithResourcesQuery) => {
  const { page, limit, status, search } = filters;
  const query: Record<string, unknown> = {};
  if (status) query.status = status;
  if (search) query.$or = [
    { nameArabic: { $regex: search, $options: "i" } },
    { nameEnglish: { $regex: search, $options: "i" } },
    { slug: { $regex: search, $options: "i" } },
    { author: { $regex: search, $options: "i" } },
  ];
  const [items, total] = await Promise.all([
    Model.find(query).sort({ order: 1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Model.countDocuments(query),
  ]);
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
};

const updateResource = async (Model: any, id: string, data: Record<string, unknown>) => {
  if (!data.status) return Model.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean();
  const current = await Model.findById(id).select("status").lean();
  if (!current) return null;
  assertTransition(current.status, data.status as ContentStatus);
  return Model.findOneAndUpdate(
    { _id: id, status: current.status },
    { $set: data },
    { new: true, runValidators: true },
  ).lean();
};

export const adminListHadith = async (filters: AdminHadithQuery) => {
  const { page, limit, status, category, type, grade, search } = filters;
  const query: Record<string, unknown> = {};
  if (status) query.status = status;
  if (category) query.category = category;
  if (type) query.hadithType = type;
  if (grade) query.primaryGrade = grade;
  if (search) query.$or = [
    { title: { $regex: search, $options: "i" } },
    { textArabic: { $regex: search, $options: "i" } },
    { primaryNarrator: { $regex: search, $options: "i" } },
  ];
  const [items, total] = await Promise.all([
    Hadith.find(query).populate("category", "nameArabic nameEnglish slug")
      .populate("narrations.book", "nameArabic nameEnglish author slug")
      .sort({ order: 1, _id: 1 }).skip((page - 1) * limit).limit(limit).lean(),
    Hadith.countDocuments(query),
  ]);
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const adminGetHadith = (id: string) => Hadith.findById(id)
  .populate("category", "nameArabic nameEnglish slug")
  .populate("narrations.book", "nameArabic nameEnglish author slug").lean();

export const createHadith = async (data: CreateHadithInput) => {
  if (!(await HadithCategory.exists({ _id: data.category }))) throw new HadithResourceNotFoundError("Hadith category not found");
  const bookIds = [...new Set(data.narrations.map((item) => item.book))];
  const booksCount = await HadithBook.countDocuments({ _id: { $in: bookIds } });
  if (booksCount !== bookIds.length) throw new HadithResourceNotFoundError("One or more hadith books were not found");
  return Hadith.create({ ...data, status: "draft" });
};

export const updateHadith = async (id: string, data: UpdateHadithInput) => {
  if (data.category && !(await HadithCategory.exists({ _id: data.category }))) throw new HadithResourceNotFoundError("Hadith category not found");
  if (data.narrations) {
    const bookIds = [...new Set(data.narrations.map((item) => item.book))];
    const count = await HadithBook.countDocuments({ _id: { $in: bookIds } });
    if (count !== bookIds.length) throw new HadithResourceNotFoundError("One or more hadith books were not found");
  }
  return updateResource(Hadith, id, data as Record<string, unknown>);
};
export const deleteHadith = (id: string) => Hadith.findByIdAndDelete(id).lean();

export const adminListHadithCategories = (filters: AdminHadithResourcesQuery) => adminListResource(HadithCategory, filters);
export const adminGetHadithCategory = (id: string) => HadithCategory.findById(id).lean();
export const createHadithCategory = (data: CreateHadithCategoryInput) => HadithCategory.create({ ...data, status: "draft" });
export const updateHadithCategory = (id: string, data: UpdateHadithCategoryInput) => updateResource(HadithCategory, id, data as Record<string, unknown>);
export const deleteHadithCategory = async (id: string) => {
  if (!(await HadithCategory.exists({ _id: id }))) return null;
  if (await Hadith.exists({ category: id })) throw new HadithResourceInUseError("Category is assigned to one or more hadith records.");
  return HadithCategory.findByIdAndDelete(id).lean();
};

export const adminListHadithBooks = (filters: AdminHadithResourcesQuery) => adminListResource(HadithBook, filters);
export const adminGetHadithBook = (id: string) => HadithBook.findById(id).lean();
export const createHadithBook = (data: CreateHadithBookInput) => HadithBook.create({ ...data, status: "draft" });
export const updateHadithBook = (id: string, data: UpdateHadithBookInput) => updateResource(HadithBook, id, data as Record<string, unknown>);
export const deleteHadithBook = async (id: string) => {
  if (!(await HadithBook.exists({ _id: id }))) return null;
  if (await Hadith.exists({ "narrations.book": id })) throw new HadithResourceInUseError("Book is referenced by one or more hadith narrations.");
  return HadithBook.findByIdAndDelete(id).lean();
};
