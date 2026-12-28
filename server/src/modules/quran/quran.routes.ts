import { Router } from "express";

import {
  getSurahs,
  getSurah,
  getAyah,
  getAyahTafsir,
  searchQuran,
  getTafsirSources,
  getSurahTafsir,
} from "./quran.controller.js";

const router = Router();

router.get("/surahs", getSurahs);
router.get("/surahs/:surahNumber", getSurah);
router.get("/surahs/:surahNumber/ayahs/:ayahNumber", getAyah);
router.get("/surahs/:surahNumber/ayahs/:ayahNumber/tafsir", getAyahTafsir);
router.get("/search", searchQuran);
router.get("/tafsir/sources", getTafsirSources);
router.get("/surahs/:surahNumber/tafsir", getSurahTafsir);

export default router;
