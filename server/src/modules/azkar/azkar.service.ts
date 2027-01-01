import Azkar from "./models/azkar.model.js";
import {
  canTransitionContentStatus,
  type ContentStatus,
} from "../../shared/content-status.js";
import type {
  CreateAzkarInput,
  ListQuery,
  UpdateAzkarInput,
} from "./azkar.validation.js";

export class InvalidContentStatusTransitionError extends Error {
  constructor(current: ContentStatus, next: ContentStatus) {
    super(`Cannot change content status from "${current}" to "${next}".`);
    this.name = "InvalidContentStatusTransitionError";
  }
}

export const listAzkar = async ({ category, status, page, limit }: ListQuery) => {
  const filter: Record<string, unknown> = {};
  if (category) filter.category = category;
  if (status) filter.status = status;

  const [items, total] = await Promise.all([
    Azkar.find(filter)
      .sort({ category: 1, order: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Azkar.countDocuments(filter),
  ]);

  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const getAzkarById = (id: string, publishedOnly = false) =>
  Azkar.findOne({
    _id: id,
    ...(publishedOnly && { status: "published" }),
  }).lean();

export const createAzkar = (data: CreateAzkarInput) =>
  Azkar.create({ ...data, status: "draft" });

export const updateAzkar = async (id: string, data: UpdateAzkarInput) => {
  const current = await Azkar.findById(id).select("status").lean();
  if (!current) return null;

  if (
    data.status &&
    !canTransitionContentStatus(current.status, data.status)
  ) {
    throw new InvalidContentStatusTransitionError(current.status, data.status);
  }

  const updateFilter: Record<string, unknown> = { _id: id };
  if (data.status) updateFilter.status = current.status;

  return Azkar.findOneAndUpdate(
    updateFilter,
    { $set: data },
    { new: true, runValidators: true },
  ).lean();
};

export const deleteAzkar = (id: string) => Azkar.findByIdAndDelete(id).lean();
