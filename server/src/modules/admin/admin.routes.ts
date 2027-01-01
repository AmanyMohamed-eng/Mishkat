import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { authenticate } from "../auth/auth.middleware.js";
import { requireAdmin } from "../auth/role.middleware.js";
import {
  CONTENT_STATUSES,
  canTransitionContentStatus,
  type ContentStatus,
} from "../../shared/content-status.js";

const router = Router();

const MANAGED_MODELS = [
  "Tafsir",
  "Hadith",
  "HadithCategory",
  "HadithBook",
  "Azkar",
  "Dua",
  "DuaCategory",
  "SeerahEvent",
  "SeerahPeriod",
  "Companion",
  "CompanionCategory",
  "CompanionEvent",
  "Library",
  "AsmaName",
] as const;

const modelSchema = z.enum(MANAGED_MODELS);
const statusSchema = z.enum(CONTENT_STATUSES);

router.use(authenticate, requireAdmin);

router.patch("/:model/:id/status", async (req, res) => {
  const modelName = modelSchema.parse(req.params.model);
  const id = z.string().regex(/^[a-f\d]{24}$/i).parse(req.params.id);
  const { status: nextStatus } = z
    .object({ status: statusSchema })
    .strict()
    .parse(req.body);

  const Model = mongoose.model(modelName);
  const current = await Model.findById(id).select("status").lean();

  if (!current) {
    res.status(404).json({
      success: false,
      message: "المحتوى غير موجود",
    });
    return;
  }

  const parsedCurrentStatus = statusSchema.safeParse(
    (current as unknown as { status?: unknown }).status,
  );

  if (!parsedCurrentStatus.success) {
    res.status(409).json({
      success: false,
      message: "حالة المحتوى الحالية غير معروفة؛ يلزم تصحيح البيانات قبل تغييرها",
    });
    return;
  }

  const currentStatus: ContentStatus = parsedCurrentStatus.data;

  if (!canTransitionContentStatus(currentStatus, nextStatus)) {
    res.status(409).json({
      success: false,
      message: "انتقال حالة المحتوى غير مسموح",
      details: `Cannot change content status from "${currentStatus}" to "${nextStatus}".`,
    });
    return;
  }

  const item = await Model.findOneAndUpdate(
    { _id: id, status: currentStatus },
    { $set: { status: nextStatus } },
    { new: true, runValidators: true },
  );

  if (!item) {
    res.status(409).json({
      success: false,
      message: "تم تعديل حالة المحتوى بواسطة مستخدم آخر؛ حدّث البيانات وحاول مرة أخرى",
    });
    return;
  }

  res.status(200).json({ success: true, data: item });
});

export default router;
