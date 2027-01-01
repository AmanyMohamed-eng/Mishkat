import SeerahPeriod from "./models/seerah-period.model.js";
import SeerahEvent from "./models/seerah-event.model.js";
import {
  CONTENT_STATUSES,
  canTransitionContentStatus,
  type ContentStatus,
} from "../../shared/content-status.js";
import type {
  GetEventsQuery,
  AdminSeerahResourcesQuery,
  AdminSeerahEventsQuery,
  CreateSeerahPeriodInput,
  UpdateSeerahPeriodInput,
  CreateSeerahEventInput,
  UpdateSeerahEventInput,
} from "./seerah.validation.js";

export const getAllPeriods = async () => {
  return SeerahPeriod.find({ status: "published" }).sort({ order: 1 }).lean();
};

export const getPeriodBySlug = async (slug: string) => {
  return SeerahPeriod.findOne({ slug, status: "published" }).lean();
};

export const getAllEvents = async (filters: GetEventsQuery) => {
  const { page, limit, period, search } = filters;
  const query: Record<string, unknown> = { status: "published" };

  if (period) {
    const periodDocument = await SeerahPeriod.findOne({ slug: period, status: "published" })
      .select("_id")
      .lean<{ _id: unknown }>();

    if (!periodDocument) {
      return { events: [], pagination: { page, limit, total: 0, pages: 0 } };
    }
    query.period = periodDocument._id;
  }

  if (search) query.$text = { $search: search };
  const skip = (page - 1) * limit;

  const [events, total] = await Promise.all([
    SeerahEvent.find(query)
      .populate("period", "titleArabic slug order")
      .sort({ period: 1, order: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    SeerahEvent.countDocuments(query),
  ]);

  return {
    events,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
};

export const getEventById = async (id: string) => {
  return SeerahEvent.findOne({ _id: id, status: "published" })
    .populate("period", "titleArabic titleEnglish slug order")
    .lean();
};

export const getEventBySlug = async (slug: string) => {
  return SeerahEvent.findOne({ slug, status: "published" })
    .populate("period", "titleArabic titleEnglish slug order")
    .lean();
};

export const getEventsByPeriod = async (slug: string, page = 1, limit = 20) => {
  const period = await SeerahPeriod.findOne({ slug, status: "published" })
    .select("_id")
    .lean<{ _id: unknown }>();

  if (!period) return null;
  const query = { period: period._id, status: "published" };

  const [events, total] = await Promise.all([
    SeerahEvent.find(query).sort({ order: 1 }).skip((page - 1) * limit).limit(limit).lean(),
    SeerahEvent.countDocuments(query),
  ]);

  return {
    period,
    events,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
};

export class SeerahResourceNotFoundError extends Error {}
export class SeerahResourceInUseError extends Error {}
export class InvalidSeerahStatusTransitionError extends Error {
  constructor(current: string, next: string) {
    super(`Cannot change content status from "${current}" to "${next}".`);
  }
}

const assertTransition = (current: string, next: ContentStatus) => {
  if (
    !CONTENT_STATUSES.includes(current as ContentStatus) ||
    !canTransitionContentStatus(current as ContentStatus, next)
  ) {
    throw new InvalidSeerahStatusTransitionError(current, next);
  }
};

const escapeRegex = (value: string) =>
  value.replaceAll("\\\\", "\\\\\\\\")
    .replaceAll(".", "\\\\.")
    .replaceAll("*", "\\\\*")
    .replaceAll("+", "\\\\+")
    .replaceAll("?", "\\\\?")
    .replaceAll("^", "\\\\^")
    .replaceAll("$", "\\\\$")
    .replaceAll("{", "\\\\{")
    .replaceAll("}", "\\\\}")
    .replaceAll("(", "\\\\(")
    .replaceAll(")", "\\\\)")
    .replaceAll("|", "\\\\|")
    .replaceAll("[", "\\\\[")
    .replaceAll("]", "\\\\]");

const updateResource = async (
  Model: any,
  id: string,
  data: Record<string, unknown>,
) => {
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

export const adminListSeerahPeriods = async (filters: AdminSeerahResourcesQuery) => {
  const { page, limit, status, search } = filters;
  const query: Record<string, unknown> = {};
  if (status) query.status = status;
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    query.$or = [
      { titleArabic: regex },
      { titleEnglish: regex },
      { slug: regex },
      { description: regex },
    ];
  }

  const [items, total] = await Promise.all([
    SeerahPeriod.find(query).sort({ order: 1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    SeerahPeriod.countDocuments(query),
  ]);
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const adminGetSeerahPeriod = (id: string) => SeerahPeriod.findById(id).lean();

export const createSeerahPeriod = (data: CreateSeerahPeriodInput) =>
  SeerahPeriod.create({ ...data, status: "draft" });

export const updateSeerahPeriod = (id: string, data: UpdateSeerahPeriodInput) =>
  updateResource(SeerahPeriod, id, data as Record<string, unknown>);

export const deleteSeerahPeriod = async (id: string) => {
  if (!(await SeerahPeriod.exists({ _id: id }))) return null;
  if (await SeerahEvent.exists({ period: id })) {
    throw new SeerahResourceInUseError("This period contains Seerah events and cannot be deleted.");
  }
  return SeerahPeriod.findByIdAndDelete(id).lean();
};

export const adminListSeerahEvents = async (filters: AdminSeerahEventsQuery) => {
  const { page, limit, status, search, period, dateCertainty } = filters;
  const query: Record<string, unknown> = {};
  if (status) query.status = status;
  if (period) query.period = period;
  if (dateCertainty) query.dateCertainty = dateCertainty;
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    query.$or = [
      { titleArabic: regex },
      { titleEnglish: regex },
      { slug: regex },
      { summary: regex },
      { contentArabic: regex },
      { characters: regex },
      { keywords: regex },
    ];
  }

  const [items, total] = await Promise.all([
    SeerahEvent.find(query)
      .populate("period", "titleArabic titleEnglish slug order")
      .populate("previousEvent", "titleArabic titleEnglish slug order")
      .populate("nextEvent", "titleArabic titleEnglish slug order")
      .sort({ period: 1, order: 1, _id: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    SeerahEvent.countDocuments(query),
  ]);
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const adminGetSeerahEvent = (id: string) => SeerahEvent.findById(id)
  .populate("period", "titleArabic titleEnglish slug order")
  .populate("previousEvent", "titleArabic titleEnglish slug order")
  .populate("nextEvent", "titleArabic titleEnglish slug order")
  .lean();

const validateEventReferences = async (
  data: Partial<CreateSeerahEventInput>,
  currentId?: string,
) => {
  if (data.period && !(await SeerahPeriod.exists({ _id: data.period }))) {
    throw new SeerahResourceNotFoundError("Seerah period not found.");
  }

  const referenceIds = [data.previousEvent, data.nextEvent].filter(
    (value): value is string => typeof value === "string",
  );
  if (referenceIds.some((id) => id === currentId)) {
    throw new SeerahResourceInUseError("An event cannot reference itself.");
  }
  if (referenceIds.length) {
    const uniqueIds = [...new Set(referenceIds)];
    const count = await SeerahEvent.countDocuments({ _id: { $in: uniqueIds } });
    if (count !== uniqueIds.length) {
      throw new SeerahResourceNotFoundError("A referenced Seerah event was not found.");
    }
  }
};

export const createSeerahEvent = async (data: CreateSeerahEventInput) => {
  await validateEventReferences(data);
  return SeerahEvent.create({ ...data, status: "draft" });
};

export const updateSeerahEvent = async (id: string, data: UpdateSeerahEventInput) => {
  await validateEventReferences(data, id);
  return updateResource(SeerahEvent, id, data as Record<string, unknown>);
};

export const deleteSeerahEvent = async (id: string) => {
  if (!(await SeerahEvent.exists({ _id: id }))) return null;
  if (await SeerahEvent.exists({ $or: [{ previousEvent: id }, { nextEvent: id }] })) {
    throw new SeerahResourceInUseError("This event is referenced by another Seerah event and cannot be deleted.");
  }
  return SeerahEvent.findByIdAndDelete(id).lean();
};
