import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { authenticate } from "../auth/auth.middleware.js";
import { requireAdmin } from "../auth/role.middleware.js";

const router = Router();
router.use(authenticate, requireAdmin);
router.patch("/:model/:id/status", async (req, res) => {
  const name = z.enum(["Tafsir", "Hadith", "Azkar", "Dua", "SeerahEvent", "SeerahPeriod", "Companion", "Library", "AsmaName"]).parse(req.params.model);
  const id = z.string().regex(/^[a-f\d]{24}$/i).parse(req.params.id);
  const { status } = z.object({ status: z.enum(["draft", "under_review", "approved", "published", "archived"]) }).parse(req.body);
  const item = await mongoose.model(name).findByIdAndUpdate(id, { status }, { new: true, runValidators: true });
  res.status(item ? 200 : 404).json({ success: !!item, data: item });
});
export default router;
