import Tafsir from "./models/tafsir.model.js";
import Ayah from "./models/ayah.model.js";
import {
  CONTENT_STATUSES,
  canTransitionContentStatus,
  type ContentStatus,
} from "../../shared/content-status.js";
import { escapeRegex } from "../../utils/arabic.js";
import type {
  AdminTafsirListQuery,
  CreateTafsirInput,
  UpdateTafsirInput,
} from "./tafsir.admin.validation.js";

export class InvalidTafsirStatusTransitionError extends Error {
  constructor(current: string, next: string) {
    super(`Cannot change content status from "${current}" to "${next}".`);
  }
}

const assertTransition = (current: string, next: ContentStatus) => {
  if (
    !CONTENT_STATUSES.includes(current as ContentStatus) ||
    !canTransitionContentStatus(current as ContentStatus, next)
  ) {
    throw new InvalidTafsirStatusTransitionError(current, next);
  }
};

export const adminListTafsir = async (filters: AdminTafsirListQuery) => {
  const { page, limit, status, surahNumber, sourceName, search } = filters;
  const query: Record<string, unknown> = {};
  if (status) query.status = status;
  if (surahNumber) query.surahNumber = surahNumber;
  if (sourceName) query.sourceName = sourceName;
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    query.$or = [
      { sourceKey: regex },
      { sourceName: regex },
      { author: regex },
      { text: regex },
    ];
  }
  const [items, total] = await Promise.all([
    Tafsir.find(query).sort({ surahNumber: 1, ayahNumber: 1, sourceName: 1 })
      .skip((page - 1) * limit).limit(limit).lean(),
    Tafsir.countDocuments(query),
  ]);
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const adminGetTafsir = (id: string) => Tafsir.findById(id).lean();

const validateAyahReferences = async (surahNumber: number, ayahNumber: number, ayahNumbers: number[]) => {
  const uniqueAyahs = [...new Set(ayahNumbers)];
  if (uniqueAyahs.length !== ayahNumbers.length || !uniqueAyahs.includes(ayahNumber)) {
    throw new Error("INVALID_TAFSIR_AYAH_REFERENCES");
  }
  const count = await Ayah.countDocuments({
    surahNumber,
    ayahNumber: { $in: uniqueAyahs },
  });
  if (count !== uniqueAyahs.length) {
    throw new Error("INVALID_TAFSIR_AYAH_REFERENCES");
  }
};

export const createTafsir = async (data: CreateTafsirInput) => {
  await validateAyahReferences(data.surahNumber, data.ayahNumber, data.ayahNumbers);
  return Tafsir.create({ ...data, status: "draft" });
};

export const updateTafsir = async (id: string, data: UpdateTafsirInput) => {
  const current = await Tafsir.findById(id).lean();
  if (!current) return null;

  const nextSurahNumber = data.surahNumber ?? current.surahNumber;
  const nextAyahNumber = data.ayahNumber ?? current.ayahNumber;
  const nextAyahNumbers = data.ayahNumbers ?? current.ayahNumbers;
  if (data.surahNumber !== undefined || data.ayahNumber !== undefined || data.ayahNumbers !== undefined) {
    await validateAyahReferences(nextSurahNumber, nextAyahNumber, nextAyahNumbers);
  }

  if (!data.status) {
    return Tafsir.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true },
    ).lean();
  }

  assertTransition(current.status, data.status);
  return Tafsir.findOneAndUpdate(
    { _id: id, status: current.status },
    { $set: data },
    { new: true, runValidators: true },
  ).lean();
};

export const deleteTafsir = (id: string) => Tafsir.findByIdAndDelete(id).lean();
