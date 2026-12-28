import type { Request, Response, NextFunction } from "express";
import { getTafsirSources as getTafsirSourcesService } from "./quran.service.js";
import { getPublishedTafsirBySurah } from "./quran.service.js";
import {
  getAllSurahs,
  getSurahByNumber,
  getAyahByNumber,
  getPublishedTafsir,
  searchAyahs,
} from "./quran.service.js";

import {
  surahNumberSchema,
  ayahParamsSchema,
  searchAyahsSchema,
} from "./quran.validation.js";

export const getSurahs = async (
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const surahs = await getAllSurahs();

    res.status(200).json({
      success: true,
      results: surahs.length,
      data: surahs,
    });
  } catch (error) {
    next(error);
  }
};

export const getSurah = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = surahNumberSchema.safeParse(req.params);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid surah number",
        errors: validation.error.issues,
      });
      return;
    }

    const surah = await getSurahByNumber(validation.data.surahNumber);

    if (!surah) {
      res.status(404).json({
        success: false,
        message: "Surah not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: surah,
    });
  } catch (error) {
    next(error);
  }
};

export const getAyah = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = ayahParamsSchema.safeParse(req.params);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid surah or ayah number",
        errors: validation.error.issues,
      });
      return;
    }

    const ayah = await getAyahByNumber(
      validation.data.surahNumber,
      validation.data.ayahNumber,
    );

    if (!ayah) {
      res.status(404).json({
        success: false,
        message: "Ayah not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: ayah,
    });
  } catch (error) {
    next(error);
  }
};

export const getAyahTafsir = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = ayahParamsSchema.safeParse(req.params);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid surah or ayah number",
        errors: validation.error.issues,
      });
      return;
    }

    const { surahNumber, ayahNumber } = validation.data;

    const ayah = await getAyahByNumber(surahNumber, ayahNumber);

    if (!ayah) {
      res.status(404).json({
        success: false,
        message: "Ayah not found",
      });
      return;
    }

    const tafsir = await getPublishedTafsir(surahNumber, ayahNumber);

    res.status(200).json({
      success: true,
      results: tafsir.length,
      data: tafsir,
    });
  } catch (error) {
    next(error);
  }
};


export const getSurahTafsir = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = surahNumberSchema.safeParse(req.params);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid surah number",
        errors: validation.error.issues,
      });
      return;
    }

    const tafsir = await getPublishedTafsirBySurah(validation.data.surahNumber);

    res.status(200).json({
      success: true,
      results: tafsir.length,
      data: tafsir,
    });
  } catch (error) {
    next(error);
  }
};

export const getTafsirSources = async (
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const sources = await getTafsirSourcesService();

    res.status(200).json({
      success: true,
      results: sources.length,
      data: sources,
    });
  } catch (error) {
    next(error);
  }
};


export const searchQuran = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const validation = searchAyahsSchema.safeParse({
      query: req.query.query,
      page: req.query.page,
      limit: req.query.limit,
    });

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid search parameters",
        errors: validation.error.issues,
      });
      return;
    }

    const result = await searchAyahs(
      validation.data.query,
      validation.data.page,
      validation.data.limit,
    );

    res.status(200).json({
      success: true,
      data: result.ayahs,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};
