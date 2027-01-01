import AsmaName from "./models/name.model.js";

type AsmaFilter = {
  status: "published";
  $or?: Array<{
    nameArabic?: { $regex: string; $options: string };
    transliteration?: { $regex: string; $options: string };
    meaning?: { $regex: string; $options: string };
  }>;
};

export const getAllNames = async (page = 1, limit = 99) => {
  const filter: AsmaFilter = {
    status: "published",
  };

  const [names, total] = await Promise.all([
    AsmaName.find(filter)
      .select("-status -createdAt -updatedAt")
      .sort({ order: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    AsmaName.countDocuments(filter),
  ]);

  return {
    names,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getNameByOrder = async (order: number) => {
  return AsmaName.findOne({
    order,
    status: "published",
  })
    .select("-status -createdAt -updatedAt")
    .lean();
};

export const searchNames = async (query: string, page = 1, limit = 20) => {
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const filter: AsmaFilter = {
    status: "published",
    $or: [
      { nameArabic: { $regex: escapedQuery, $options: "i" } },
      { transliteration: { $regex: escapedQuery, $options: "i" } },
      { meaning: { $regex: escapedQuery, $options: "i" } },
    ],
  };

  const [names, total] = await Promise.all([
    AsmaName.find(filter)
      .select("-status -createdAt -updatedAt")
      .sort({ order: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    AsmaName.countDocuments(filter),
  ]);

  return {
    names,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};
