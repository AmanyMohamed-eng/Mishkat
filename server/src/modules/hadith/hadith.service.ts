import Hadith from "./models/hadith.model.js";
import HadithCategory from "./models/hadith-category.model.js";
import HadithBook from "./models/hadith-book.model.js";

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
