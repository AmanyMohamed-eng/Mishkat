import { Router, type RequestHandler } from "express";
import * as controller from "./azkar.controller.js";

// TODO: استبدلها بالـ auth middleware بتاعك. حاليًا بترفض أي طلب للأمان.
const requireAdmin: RequestHandler = (_req, res) => {
  res.status(403).json({ message: "غير مسموح" });
};

const router = Router();

// routes الأدمن لازم تيجي قبل /:id
router.get("/admin", requireAdmin, controller.listAll);
router.get("/admin/:id", requireAdmin, controller.getOne);
router.post("/", requireAdmin, controller.create);
router.patch("/:id", requireAdmin, controller.update);
router.delete("/:id", requireAdmin, controller.remove);

router.get("/", controller.listPublished);
router.get("/:id", controller.getPublished);

export default router;
