import { Router } from "express";
import { authenticate } from "../auth/auth.middleware.js";
import { requireAdmin } from "../auth/role.middleware.js";
import {
  adminListTafsirController,
  adminGetTafsirController,
  createTafsirController,
  updateTafsirController,
  deleteTafsirController,
} from "./tafsir.admin.controller.js";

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

router.use("/admin", authenticate, requireAdmin);
router.get("/admin/tafsir", adminListTafsirController);
router.get("/admin/tafsir/:id", adminGetTafsirController);
router.post("/admin/tafsir", createTafsirController);
router.patch("/admin/tafsir/:id", updateTafsirController);
router.delete("/admin/tafsir/:id", deleteTafsirController);

router.get("/surahs", getSurahs);
router.get("/surahs/:surahNumber", getSurah);
router.get("/surahs/:surahNumber/ayahs/:ayahNumber", getAyah);
router.get("/surahs/:surahNumber/ayahs/:ayahNumber/tafsir", getAyahTafsir);
router.get("/search", searchQuran);
router.get("/tafsir/sources", getTafsirSources);
router.get("/surahs/:surahNumber/tafsir", getSurahTafsir);

export default router;
