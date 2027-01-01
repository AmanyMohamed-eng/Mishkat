import { Router } from "express";
import Library from "./library.model.js";
import { authenticate } from "../auth/auth.middleware.js";
import { requireAdmin } from "../auth/role.middleware.js";
import { createLibraryAdminHandlers } from "./library.admin.controller.js";

export const libraryRouter = (type: "prophet" | "tabii" | "place" | "sunnah") => {
  const router = Router();
  const admin = createLibraryAdminHandlers(type);

  router.use("/admin", authenticate, requireAdmin);

  router.get("/admin", admin.list);
  router.get("/admin/:id", admin.get);
  router.post("/admin", admin.create);
  router.patch("/admin/:id", admin.update);
  router.delete("/admin/:id", admin.delete);

  router.get("/", async (_req, res, next) => {
    try {
      const items = await Library.find({ type, status: "published" }).sort({ order: 1 }).lean();
      return res.json({ success: true, data: items });
    } catch (error) {
      return next(error);
    }
  });

  router.get("/:slug", async (req, res, next) => {
    try {
      const item = await Library.findOne({
        type,
        slug: String(req.params.slug),
        status: "published",
      }).lean();
      return res.status(item ? 200 : 404).json({ success: !!item, data: item });
    } catch (error) {
      return next(error);
    }
  });

  return router;
};
