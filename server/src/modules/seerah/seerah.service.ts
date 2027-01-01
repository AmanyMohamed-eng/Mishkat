import SeerahPeriod from "./models/seerah-period.model.js";
import SeerahEvent from "./models/seerah-event.model.js";
import type { GetEventsQuery } from "./seerah.validation.js";

export const getAllPeriods = async () => {
  return SeerahPeriod.find({ status: "published" }).sort({ order: 1 }).lean();
};

export const getPeriodBySlug = async (slug: string) => {
  return SeerahPeriod.findOne({
    slug,
    status: "published",
  }).lean();
};

export const getAllEvents = async (filters: GetEventsQuery) => {
  const { page, limit, period, search } = filters;

  const query: Record<string, unknown> = {
    status: "published",
  };

  if (period) {
    const periodDocument = await SeerahPeriod.findOne({
      slug: period,
      status: "published",
    })
      .select("_id")
      .lean<{ _id: unknown }>();

    if (!periodDocument) {
      return {
        events: [],
        pagination: {
          page,
          limit,
          total: 0,
          pages: 0,
        },
      };
    }

    query.period = periodDocument._id;
  }

  if (search) {
    query.$text = { $search: search };
  }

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
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

export const getEventById = async (id: string) => {
  return SeerahEvent.findOne({
    _id: id,
    status: "published",
  })
    .populate("period", "titleArabic titleEnglish slug order")
    .lean();
};

export const getEventBySlug = async (slug: string) => {
  return SeerahEvent.findOne({
    slug,
    status: "published",
  })
    .populate("period", "titleArabic titleEnglish slug order")
    .lean();
};

export const getEventsByPeriod = async (slug: string, page = 1, limit = 20) => {
  const period = await SeerahPeriod.findOne({
    slug,
    status: "published",
  })
    .select("_id")
    .lean<{ _id: unknown }>();

  if (!period) return null;

  const query = {
    period: period._id,
    status: "published",
  };

  const [events, total] = await Promise.all([
    SeerahEvent.find(query)
      .sort({ order: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    SeerahEvent.countDocuments(query),
  ]);

  return {
    period,
    events,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};
