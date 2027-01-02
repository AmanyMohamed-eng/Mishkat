import { Router } from "express";
import { Schema, model } from "mongoose";
import bcrypt from "bcrypt";
import { z } from "zod";
import {
  authenticate,
  type AuthenticatedRequest,
} from "../auth/auth.middleware.js";
import User from "../users/user.model.js";

// favorites, bookmarks, reading position, personal notes, progress, tasbeeh sessions, settings
const Item = model(
  "UserItem",
  new Schema(
    {
      user: { type: Schema.Types.ObjectId, required: true },
      kind: { type: String, required: true },
      key: { type: String, required: true },
      data: { type: Schema.Types.Mixed, default: {} },
    },
    { timestamps: true, versionKey: false },
  ).index({ user: 1, kind: 1, key: 1 }, { unique: true }),
);

const kind = z.enum([
  "favorite",
  "bookmark",
  "last-read",
  "notes",
  "adhkar-progress",
  "tasbeeh",
  "settings",
]);

const body = z.object({
  data: z
    .record(z.string(), z.union([z.string().max(500), z.number(), z.boolean()]))
    .default({}),
});

const key = z.string().min(1).max(100);

const router = Router();

router.use(authenticate);

router.get("/items/:kind", async (req: AuthenticatedRequest, res) => {
  const data = await Item.find({
    user: req.userId,
    kind: kind.parse(req.params.kind),
  })
    .sort({ updatedAt: -1 })
    .limit(500)
    .lean();

  res.json({ success: true, data });
});

router.put("/items/:kind/:key", async (req: AuthenticatedRequest, res) => {
  const filter = {
    user: req.userId,
    kind: kind.parse(req.params.kind),
    key: key.parse(req.params.key),
  };

  const data = await Item.findOneAndUpdate(
    filter,
    { $set: { data: body.parse(req.body).data } },
    { upsert: true, new: true },
  );

  res.json({ success: true, data });
});

router.delete("/items/:kind/:key", async (req: AuthenticatedRequest, res) => {
  await Item.deleteOne({
    user: req.userId,
    kind: kind.parse(req.params.kind),
    key: key.parse(req.params.key),
  });

  res.status(204).end();
});

router.patch("/profile", async (req: AuthenticatedRequest, res) => {
  const { name } = z
    .object({ name: z.string().trim().min(2).max(100) })
    .parse(req.body);

  await User.updateOne({ _id: req.userId }, { name });

  res.json({ success: true });
});

router.patch("/password", async (req: AuthenticatedRequest, res) => {
  const input = z
    .object({
      current: z.string(),
      next: z.string().min(8).max(72),
    })
    .parse(req.body);

  const user = await User.findById(req.userId).select("+password");

  if (!user || !(await bcrypt.compare(input.current, user.password))) {
    res.status(401).json({
      success: false,
      message: "Invalid password",
    });
    return;
  }

  user.password = await bcrypt.hash(input.next, 12);
  await user.save();

  res.json({ success: true });
});

export default router;
