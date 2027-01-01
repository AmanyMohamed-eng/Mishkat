import Library from "./library.model.js";
import {
  CONTENT_STATUSES,
  canTransitionContentStatus,
  type ContentStatus,
} from "../../shared/content-status.js";
import { escapeRegex } from "../../utils/arabic.js";
import type {
  AdminLibraryListQuery,
  CreateLibraryItemInput,
  UpdateLibraryItemInput,
} from "./library.admin.validation.js";

export type LibraryType = "prophet" | "tabii" | "place" | "sunnah";

export class LibraryItemNotFoundError extends Error {}
export class InvalidLibraryStatusTransitionError extends Error {
  constructor(current: string, next: string) {
    super(`Cannot change content status from "${current}" to "${next}".`);
  }
}

const assertTransition = (current: string, next: ContentStatus) => {
  if (
    !CONTENT_STATUSES.includes(current as ContentStatus) ||
    !canTransitionContentStatus(current as ContentStatus, next)
  ) {
    throw new InvalidLibraryStatusTransitionError(current, next);
  }
};

export const adminListLibraryItems = async (
  type: LibraryType,
  filters: AdminLibraryListQuery,
) => {
  const { page, limit, status, search } = filters;
  const query: Record<string, unknown> = { type };
  if (status) query.status = status;
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    query.$or = [
      { nameArabic: regex },
      { summary: regex },
      { slug: regex },
    ];
  }

  const [items, total] = await Promise.all([
    Library.find(query).sort({ order: 1 }).skip((page - 1) * limit).limit(limit).lean(),
    Library.countDocuments(query),
  ]);

  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const adminGetLibraryItem = (type: LibraryType, id: string) =>
  Library.findOne({ _id: id, type }).lean();

export const createLibraryItem = (type: LibraryType, data: CreateLibraryItemInput) =>
  Library.create({ ...data, type, status: "draft" });

export const updateLibraryItem = async (
  type: LibraryType,
  id: string,
  data: UpdateLibraryItemInput,
) => {
  if (!data.status) {
    return Library.findOneAndUpdate(
      { _id: id, type },
      { $set: data },
      { new: true, runValidators: true },
    ).lean();
  }

  const current = await Library.findOne({ _id: id, type }).select("status").lean();
  if (!current) return null;

  assertTransition(current.status, data.status);

  return Library.findOneAndUpdate(
    { _id: id, type, status: current.status },
    { $set: data },
    { new: true, runValidators: true },
  ).lean();
};

export const deleteLibraryItem = (type: LibraryType, id: string) =>
  Library.findOneAndDelete({ _id: id, type }).lean();
