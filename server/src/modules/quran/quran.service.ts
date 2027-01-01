import { normalizeArabic, escapeRegex } from "../../utils/arabic.js";
import Surah from "./models/surah.model.js";
import Ayah from "./models/ayah.model.js";
import Tafsir from "./models/tafsir.model.js";

const BASMALA = "بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ";

export const getAllSurahs = async () => {
  return Surah.find().sort({ surahNumber: 1 }).lean();
};

export const getSurahByNumber = async (surahNumber: number) => {
  const surah = await Surah.findOne({ surahNumber }).lean();

  if (!surah) {
    return null;
  }

  const ayahs = await Ayah.find({ surahNumber }).sort({ ayahNumber: 1 }).lean();

  return {
    ...surah,
    basmala: surah.hasBasmala ? BASMALA : null,
    ayahs,
  };
};

export const getAyahByNumber = async (
  surahNumber: number,
  ayahNumber: number,
) => {
  return Ayah.findOne({
    surahNumber,
    ayahNumber,
  }).lean();
};

export const getPublishedTafsir = async (
  surahNumber: number,
  ayahNumber: number,
  sourceKey?: string,
) => {
  const filter: Record<string, unknown> = {
    surahNumber,
    ayahNumbers: ayahNumber,
    status: "published",
  };

  if (sourceKey) filter.sourceKey = sourceKey;

  return Tafsir.find(filter)
    .select("-status -createdAt -updatedAt -__v")
    .sort({ sourceName: 1 })
    .lean();
};

export const getPublishedTafsirBySurah = async (
  surahNumber: number,
  sourceKey?: string,
) => {
  const filter: Record<string, unknown> = {
    surahNumber,
    status: "published",
  };

  if (sourceKey) {
    filter.sourceKey = sourceKey;
  }

  return Tafsir.find(filter)
    .select("-status -createdAt -updatedAt -__v")
    .sort({ ayahNumber: 1, sourceName: 1 })
    .lean();
};

export const getTafsirSources = async () => {
  return Tafsir.aggregate([
    {
      $match: {
        status: "published",
      },
    },
    {
      $group: {
        _id: "$sourceName",
        sourceName: { $first: "$sourceName" },
        author: { $first: "$author" },
      },
    },
    {
      $project: {
        _id: 0,
        sourceName: 1,
        author: 1,
      },
    },
    {
      $sort: {
        sourceName: 1,
      },
    },
  ]);
};

export const searchAyahs = async (query: string, page = 1, limit = 20) => {
  const escapedQuery = escapeRegex(normalizeArabic(query));

  const skip = (page - 1) * limit;

  const filter = {
    textSimple: {
      $regex: escapedQuery,
      $options: "i",
    },
  };

  const [ayahs, total] = await Promise.all([
    Ayah.find(filter)
      .sort({ surahNumber: 1, ayahNumber: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Ayah.countDocuments(filter),
  ]);

  return {
    ayahs,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getQuranDatabaseStats = async () => {
  const [surahsCount, ayahsCount, firstSurah] = await Promise.all([
    Surah.countDocuments(),
    Ayah.countDocuments(),
    Surah.findOne({ surahNumber: 1 }).lean(),
  ]);

  return {
    surahsCount,
    ayahsCount,
    firstSurah,
  };
};
