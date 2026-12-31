import Dua from "./models/dua.model.js";
import DuaCategory from "./models/dua-category.model.js";

interface DuaFilters {
  page?: number;
  limit?: number;
  category?: string;
  sourceType?: "quran" | "hadith";
  search?: string;
}

export const getAllCategories = async () => {
  return DuaCategory.find({ status: "published" }).sort({ order: 1 }).lean();
};

export const getAllDuas = async (filters: DuaFilters) => {
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 20;

  const query: Record<string, unknown> = {
    status: "published",
  };

  if (filters.sourceType) {
    query.sourceType = filters.sourceType;
  }

  if (filters.category) {
    const category = await DuaCategory.findOne({
      slug: filters.category,
      status: "published",
    }).select("_id");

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
    query.$text = { $search: filters.search };
  }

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
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getDuaById = async (id: string) => {
  return Dua.findOne({
    _id: id,
    status: "published",
  })
    .populate("category", "nameArabic nameEnglish slug")
    .lean();
};
