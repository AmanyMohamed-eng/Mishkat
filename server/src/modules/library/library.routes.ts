import { Router } from "express";
import Library from "./library.model.js";

export const libraryRouter = (type: "prophet" | "tabii" | "place" | "sunnah") => {
  const router = Router();
  router.get("/", async (_req, res) => {
    res.json({ success: true, data: await Library.find({ type, status: "published" }).sort({ order: 1 }).lean() });
  });
  router.get("/:slug", async (req, res) => {
    const item = await Library.findOne({ type, slug: String(req.params.slug), status: "published" }).lean();
    res.status(item ? 200 : 404).json({ success: !!item, data: item });
  });
  return router;
};
