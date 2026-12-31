import Azkar from "./models/azkar.model.js";
import type {
  CreateAzkarInput,
  ListQuery,
  UpdateAzkarInput,
} from "./azkar.validation.js";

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

export const createAzkar = (data: CreateAzkarInput) => Azkar.create(data);

export const updateAzkar = (id: string, data: UpdateAzkarInput) =>
  Azkar.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true },
  ).lean();

export const deleteAzkar = (id: string) => Azkar.findByIdAndDelete(id).lean();
