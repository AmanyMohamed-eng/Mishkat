import { escapeRegex } from "../../utils/arabic.js";
import Companion from "./models/companion.model.js";
import CompanionCategory from "./models/companion-category.model.js";
import CompanionEvent from "./models/companion-event.model.js";

interface ListOptions {
  page: number;
  limit: number;
  q?: string;
  gender?: "male" | "female";
  category?: string;
}

export const getAllCompanions = async (options: ListOptions) => {
  const { page, limit, q, gender, category } = options;

  const filter: Record<string, any> = {
    status: "published",
  };

  if (gender) {
    filter.gender = gender;
  }

  if (category) {
    const categoryDoc = await CompanionCategory.findOne({
      slug: category,
      status: "published",
    }).select("_id");

    if (!categoryDoc) {
      return {
        data: [],
        pagination: {
          total: 0,
          page,
          limit,
          pages: 0,
        },
      };
    }

    filter.categories = categoryDoc._id;
  }

  if (q) {
    filter.$or = [
      { nameArabic: { $regex: escapeRegex(q), $options: "i" } },
      { nameEnglish: { $regex: escapeRegex(q), $options: "i" } },
      { fullName: { $regex: escapeRegex(q), $options: "i" } },
      { keywords: { $regex: escapeRegex(q), $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Companion.find(filter)
      .select("-sources -biography")
      .populate("categories", "nameArabic nameEnglish slug")
      .sort({ nameArabic: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Companion.countDocuments(filter),
  ]);

  return {
    data,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};

export const getCompanionBySlug = async (slug: string) => {
  return Companion.findOne({
    slug,
    status: "published",
  })
    .populate("categories", "nameArabic nameEnglish slug")
    .populate("father", "nameArabic nameEnglish slug")
    .populate("mother", "nameArabic nameEnglish slug")
    .populate("spouses", "nameArabic nameEnglish slug")
    .populate("children", "nameArabic nameEnglish slug")
    .populate("relatedCharacters", "nameArabic nameEnglish slug")
    .lean();
};

export const getAllCategories = async (page = 1, limit = 50) => {
  const filter = { status: "published" as const };

  const [data, total] = await Promise.all([
    CompanionCategory.find(filter)
      .sort({ order: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    CompanionCategory.countDocuments(filter),
  ]);

  return {
    data,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};

export const getCategoryBySlug = async (slug: string) => {
  return CompanionCategory.findOne({
    slug,
    status: "published",
  }).lean();
};

export const getCompanionsByCategory = async (
  slug: string,
  page = 1,
  limit = 20,
) => {
  const category = await CompanionCategory.findOne({
    slug,
    status: "published",
  }).select("_id nameArabic nameEnglish slug");

  if (!category) {
    return null;
  }

  const filter = {
    categories: category._id,
    status: "published" as const,
  };

  const [data, total] = await Promise.all([
    Companion.find(filter)
      .select("-sources -biography")
      .populate("categories", "nameArabic nameEnglish slug")
      .sort({ nameArabic: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Companion.countDocuments(filter),
  ]);

  return {
    category,
    data,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
};

export const getCompanionEvents = async (slug: string) => {
  const companion = await Companion.findOne({
    slug,
    status: "published",
  }).select("_id nameArabic");

  if (!companion) {
    return null;
  }

  return CompanionEvent.find({
    companions: companion._id,
    status: "published",
  })
    .sort({ order: 1 })
    .lean();
};

export const getRelatedCompanions = async (slug: string) => {
  const companion = await Companion.findOne({
    slug,
    status: "published",
  }).select("_id categories relatedCharacters");

  if (!companion) {
    return null;
  }

  const relatedIds = new Set<string>();

  for (const id of companion.relatedCharacters) {
    relatedIds.add(id.toString());
  }

  const related = await Companion.find({
    $or: [
      { _id: { $in: [...relatedIds] } },
      {
        categories: { $in: companion.categories },
        _id: { $ne: companion._id },
      },
    ],
    status: "published",
  })
    .select("nameArabic nameEnglish fullName slug description gender")
    .limit(12)
    .lean();

  return related;
};
