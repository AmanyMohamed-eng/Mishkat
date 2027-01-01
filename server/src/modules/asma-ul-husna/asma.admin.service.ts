import AsmaName from "./models/name.model.js";
import {
  CONTENT_STATUSES,
  canTransitionContentStatus,
  type ContentStatus,
} from "../../shared/content-status.js";
import { escapeRegex } from "../../utils/arabic.js";
import type {
  AdminAsmaListQuery,
  CreateAsmaNameInput,
  UpdateAsmaNameInput,
} from "./asma.admin.validation.js";

export class InvalidAsmaStatusTransitionError extends Error {
  constructor(current: string, next: string) {
    super(`Cannot change content status from "${current}" to "${next}".`);
  }
}

const assertTransition = (current: string, next: ContentStatus) => {
  if (
    !CONTENT_STATUSES.includes(current as ContentStatus) ||
    !canTransitionContentStatus(current as ContentStatus, next)
  ) {
    throw new InvalidAsmaStatusTransitionError(current, next);
  }
};

export const adminListAsmaNames = async (filters: AdminAsmaListQuery) => {
  const { page, limit, status, search } = filters;
  const query: Record<string, unknown> = {};
  if (status) query.status = status;
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    query.$or = [
      { nameArabic: regex },
      { transliteration: regex },
      { meaning: regex },
      { explanation: regex },
    ];
  }
  const [items, total] = await Promise.all([
    AsmaName.find(query).sort({ order: 1 }).skip((page - 1) * limit).limit(limit).lean(),
    AsmaName.countDocuments(query),
  ]);
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const adminGetAsmaName = (id: string) => AsmaName.findById(id).lean();

export const createAsmaName = (data: CreateAsmaNameInput) =>
  AsmaName.create({ ...data, status: "draft" });

export const updateAsmaName = async (id: string, data: UpdateAsmaNameInput) => {
  if (!data.status) {
    return AsmaName.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true },
    ).lean();
  }
  const current = await AsmaName.findById(id).select("status").lean();
  if (!current) return null;
  assertTransition(current.status, data.status);
  return AsmaName.findOneAndUpdate(
    { _id: id, status: current.status },
    { $set: data },
    { new: true, runValidators: true },
  ).lean();
};

export const deleteAsmaName = (id: string) => AsmaName.findByIdAndDelete(id).lean();
