import Dua from "./models/dua.model.js";
import DuaCategory from "./models/dua-category.model.js";
import {
  CONTENT_STATUSES,
  canTransitionContentStatus,
  type ContentStatus,
} from "../../shared/content-status.js";
import type {
  AdminDuasQuery,
  CreateDuaInput,
  UpdateDuaInput,
  AdminDuaCategoriesQuery,
  CreateDuaCategoryInput,
  UpdateDuaCategoryInput,
} from "./dua.validation.js";

interface DuaFilters {
  page?: number;
  limit?: number;
  category?: string;
  sourceType?: "quran" | "hadith";
  search?: string;
}

export class InvalidDuaStatusTransitionError extends Error {
  constructor(current: string, next: string) {
    super(`Cannot change dua status from "${current}" to "${next}".`);
    this.name = "InvalidDuaStatusTransitionError";
  }
}

export class DuaCategoryNotFoundError extends Error {
  constructor() {
    super("Dua category was not found.");
    this.name = "DuaCategoryNotFoundError";
  }
}

export const getAllCategories = async () => {
  return DuaCategory.find({ status: "published" }).sort({ order: 1 }).lean();
};

export const getAllDuas = async (filters: DuaFilters) => {
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 20;

  const query: Record<string, unknown> = { status: "published" };

  if (filters.sourceType) query.sourceType = filters.sourceType;

  if (filters.category) {
    const category = await DuaCategory.findOne({
      slug: filters.category,
      status: "published",
    }).select("_id");

    if (!category) {
      return { data: [], pagination: { page, limit, total: 0, totalPages: 0 } };
    }

    query.category = category._id;
  }

  if (filters.search) query.$text = { $search: filters.search };

  const [data, total] = await Promise.all([
    Dua.find(query)
      .populate("category", "nameArabic nameEnglish slug")
      .sort({ order: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Dua.countDocuments(query),
  ]);

  return {
    data,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const getDuaById = async (id: string) => {
  return Dua.findOne({ _id: id, status: "published" })
    .populate("category", "nameArabic nameEnglish slug")
    .lean();
};

export const adminListDuas = async (filters: AdminDuasQuery) => {
  const { page, limit, ...criteria } = filters;
  const query: Record<string, unknown> = {};

  if (criteria.status) query.status = criteria.status;
  if (criteria.category) query.category = criteria.category;
  if (criteria.sourceType) query.sourceType = criteria.sourceType;
  if (criteria.search) {
    query.$or = [
      { title: { $regex: criteria.search, $options: "i" } },
      { textArabic: { $regex: criteria.search, $options: "i" } },
    ];
  }

  const [items, total] = await Promise.all([
    Dua.find(query)
      .populate("category", "nameArabic nameEnglish slug")
      .sort({ order: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Dua.countDocuments(query),
  ]);

  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const adminGetDua = (id: string) =>
  Dua.findById(id).populate("category", "nameArabic nameEnglish slug").lean();

export const createDua = async (data: CreateDuaInput) => {
  const categoryExists = await DuaCategory.exists({ _id: data.category });
  if (!categoryExists) throw new DuaCategoryNotFoundError();

  return Dua.create({ ...data, status: "draft" });
};

export const updateDua = async (id: string, data: UpdateDuaInput) => {
  if (data.category) {
    const categoryExists = await DuaCategory.exists({ _id: data.category });
    if (!categoryExists) throw new DuaCategoryNotFoundError();
  }

  if (!data.status) {
    return Dua.findByIdAndUpdate(id, { $set: data }, {
      new: true,
      runValidators: true,
    }).populate("category", "nameArabic nameEnglish slug").lean();
  }

  const current = await Dua.findById(id).select("status").lean();
  if (!current) return null;

  const currentStatus = current.status as ContentStatus;
  if (
    !CONTENT_STATUSES.includes(currentStatus) ||
    !canTransitionContentStatus(currentStatus, data.status)
  ) {
    throw new InvalidDuaStatusTransitionError(current.status, data.status);
  }

  return Dua.findOneAndUpdate(
    { _id: id, status: currentStatus },
    { $set: data },
    { new: true, runValidators: true },
  ).populate("category", "nameArabic nameEnglish slug").lean();
};

export const deleteDua = (id: string) => Dua.findByIdAndDelete(id).lean();


export class DuaCategoryInUseError extends Error {
  constructor() {
    super("Cannot delete a dua category while duas are assigned to it.");
    this.name = "DuaCategoryInUseError";
  }
}

export class InvalidDuaCategoryStatusTransitionError extends Error {
  constructor(current: string, next: string) {
    super(`Cannot change dua category status from "${current}" to "${next}".`);
    this.name = "InvalidDuaCategoryStatusTransitionError";
  }
}

export const adminListDuaCategories = async (filters: AdminDuaCategoriesQuery) => {
  const { page, limit, status, search } = filters;
  const query: Record<string, unknown> = {};
  if (status) query.status = status;
  if (search) {
    query.$or = [
      { nameArabic: { $regex: search, $options: "i" } },
      { nameEnglish: { $regex: search, $options: "i" } },
      { slug: { $regex: search, $options: "i" } },
    ];
  }

  const [items, total] = await Promise.all([
    DuaCategory.find(query)
      .sort({ order: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    DuaCategory.countDocuments(query),
  ]);

  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const adminGetDuaCategory = (id: string) => DuaCategory.findById(id).lean();

export const createDuaCategory = (data: CreateDuaCategoryInput) =>
  DuaCategory.create({ ...data, status: "draft" });

export const updateDuaCategory = async (
  id: string,
  data: UpdateDuaCategoryInput,
) => {
  if (!data.status) {
    return DuaCategory.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true },
    ).lean();
  }

  const current = await DuaCategory.findById(id).select("status").lean();
  if (!current) return null;

  const currentStatus = current.status as ContentStatus;
  if (
    !CONTENT_STATUSES.includes(currentStatus) ||
    !canTransitionContentStatus(currentStatus, data.status)
  ) {
    throw new InvalidDuaCategoryStatusTransitionError(current.status, data.status);
  }

  return DuaCategory.findOneAndUpdate(
    { _id: id, status: currentStatus },
    { $set: data },
    { new: true, runValidators: true },
  ).lean();
};

export const deleteDuaCategory = async (id: string) => {
  const categoryExists = await DuaCategory.exists({ _id: id });
  if (!categoryExists) return null;

  const hasDuas = await Dua.exists({ category: id });
  if (hasDuas) throw new DuaCategoryInUseError();

  return DuaCategory.findByIdAndDelete(id).lean();
};
