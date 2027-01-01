import Companion from "./models/companion.model.js";
import CompanionCategory from "./models/companion-category.model.js";
import CompanionEvent from "./models/companion-event.model.js";
import SeerahEvent from "../seerah/models/seerah-event.model.js";
import { CONTENT_STATUSES, canTransitionContentStatus, type ContentStatus } from "../../shared/content-status.js";
import { escapeRegex } from "../../utils/arabic.js";
import type {
  AdminListQuery, AdminCompanionQuery, AdminEventQuery,
  CreateCompanionInput, UpdateCompanionInput, CreateCategoryInput, UpdateCategoryInput,
  CreateCompanionEventInput, UpdateCompanionEventInput,
} from "./companions.admin.validation.js";

export class CompanionNotFoundError extends Error {}
export class CompanionResourceInUseError extends Error {}
export class InvalidCompanionStatusTransitionError extends Error {
  constructor(current: string, next: string) {
    super(`Cannot change content status from "${current}" to "${next}".`);
  }
}
const assertTransition = (current: string, next: ContentStatus) => {
  if (!CONTENT_STATUSES.includes(current as ContentStatus) ||
      !canTransitionContentStatus(current as ContentStatus, next)) {
    throw new InvalidCompanionStatusTransitionError(current, next);
  }
};
const updateResource = async (Model: any, id: string, data: Record<string, unknown>) => {
  if (!data.status) {
    return Model.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean();
  }
  const current = await Model.findById(id).select("status").lean();
  if (!current) return null;
  assertTransition(current.status, data.status as ContentStatus);
  return Model.findOneAndUpdate(
    { _id: id, status: current.status },
    { $set: data },
    { new: true, runValidators: true },
  ).lean();
};
const list = async (Model: any, filters: AdminListQuery, fields: string[], sort: Record<string, 1 | -1>, extra: Record<string, unknown> = {}) => {
  const { page, limit, status, search } = filters;
  const query: Record<string, unknown> = { ...extra };
  if (status) query.status = status;
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    query.$or = fields.map((field) => ({ [field]: regex }));
  }
  const [items, total] = await Promise.all([
    Model.find(query).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
    Model.countDocuments(query),
  ]);
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const adminListCompanions = (filters: AdminCompanionQuery) => {
  const extra: Record<string, unknown> = {};
  if (filters.gender) extra.gender = filters.gender;
  if (filters.category) extra.categories = filters.category;
  return list(Companion, filters, ["nameArabic", "nameEnglish", "fullName", "slug", "biography", "keywords"], { nameArabic: 1 }, extra);
};
export const adminGetCompanion = (id: string) => Companion.findById(id)
  .populate("categories", "nameArabic nameEnglish slug")
  .populate("father", "nameArabic nameEnglish slug")
  .populate("mother", "nameArabic nameEnglish slug")
  .populate("spouses", "nameArabic nameEnglish slug")
  .populate("children", "nameArabic nameEnglish slug")
  .populate("relatedCharacters", "nameArabic nameEnglish slug").lean();

const validateCompanionReferences = async (data: Partial<CreateCompanionInput>, currentId?: string) => {
  const ids = [
    ...(data.categories ?? []),
    ...(data.spouses ?? []),
    ...(data.children ?? []),
    ...(data.relatedCharacters ?? []),
    ...(data.father ? [data.father] : []),
    ...(data.mother ? [data.mother] : []),
  ];
  if (currentId && ids.includes(currentId)) {
    throw new CompanionResourceInUseError("A companion cannot reference itself.");
  }
  const unique = [...new Set(ids)];
  if (unique.length) {
    const [companions, categories] = await Promise.all([
      Companion.countDocuments({ _id: { $in: unique } }),
      CompanionCategory.countDocuments({ _id: { $in: data.categories ?? [] } }),
    ]);
    const companionIds = unique.filter((id) => !(data.categories ?? []).includes(id));
    if (companions !== companionIds.length || categories !== (data.categories ?? []).length) {
      throw new CompanionNotFoundError("One or more related companions or categories were not found.");
    }
  }
};
export const createCompanion = async (data: CreateCompanionInput) => {
  await validateCompanionReferences(data);
  return Companion.create({ ...data, status: "draft" });
};
export const updateCompanion = async (id: string, data: UpdateCompanionInput) => {
  await validateCompanionReferences(data, id);
  return updateResource(Companion, id, data as Record<string, unknown>);
};
export const deleteCompanion = async (id: string) => {
  if (!(await Companion.exists({ _id: id }))) return null;
  const [referenced, hasEvents] = await Promise.all([
    Companion.exists({ $or: [
      { father: id }, { mother: id }, { spouses: id }, { children: id }, { relatedCharacters: id },
    ] }),
    CompanionEvent.exists({ companions: id }),
  ]);
  if (referenced || hasEvents) {
    throw new CompanionResourceInUseError("This companion is referenced by another record and cannot be deleted.");
  }
  return Companion.findByIdAndDelete(id).lean();
};

export const adminListCategories = (filters: AdminListQuery) =>
  list(CompanionCategory, filters, ["nameArabic", "nameEnglish", "slug", "description"], { order: 1 });
export const adminGetCategory = (id: string) => CompanionCategory.findById(id).lean();
export const createCategory = (data: CreateCategoryInput) => CompanionCategory.create({ ...data, status: "draft" });
export const updateCategory = (id: string, data: UpdateCategoryInput) =>
  updateResource(CompanionCategory, id, data as Record<string, unknown>);
export const deleteCategory = async (id: string) => {
  if (!(await CompanionCategory.exists({ _id: id }))) return null;
  if (await Companion.exists({ categories: id })) {
    throw new CompanionResourceInUseError("This category is assigned to companions and cannot be deleted.");
  }
  return CompanionCategory.findByIdAndDelete(id).lean();
};

export const adminListEvents = (filters: AdminEventQuery) => {
  const extra: Record<string, unknown> = {};
  if (filters.companion) extra.companions = filters.companion;
  if (filters.dateCertainty) extra.dateCertainty = filters.dateCertainty;
  return list(CompanionEvent, filters, ["titleArabic", "titleEnglish", "slug", "description"], { order: 1 }, extra);
};
export const adminGetEvent = (id: string) => CompanionEvent.findById(id)
  .populate("companions", "nameArabic nameEnglish slug")
  .lean();
const validateEventReferences = async (data: Partial<CreateCompanionEventInput>) => {
  if (data.companions?.length) {
    const count = await Companion.countDocuments({ _id: { $in: data.companions } });
    if (count !== new Set(data.companions).size) {
      throw new CompanionNotFoundError("One or more companions were not found.");
    }
  }
  if (data.seerahEventSlug && !(await SeerahEvent.exists({ slug: data.seerahEventSlug }))) {
    throw new CompanionNotFoundError("The linked Seerah event was not found.");
  }
};
export const createEvent = async (data: CreateCompanionEventInput) => {
  await validateEventReferences(data);
  return CompanionEvent.create({ ...data, status: "draft" });
};
export const updateEvent = async (id: string, data: UpdateCompanionEventInput) => {
  await validateEventReferences(data);
  return updateResource(CompanionEvent, id, data as Record<string, unknown>);
};
export const deleteEvent = (id: string) => CompanionEvent.findByIdAndDelete(id).lean();
