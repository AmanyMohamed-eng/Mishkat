import { Router, type RequestHandler } from "express";
import { authenticate } from "../auth/auth.middleware.js";
import { requireAdmin } from "../auth/role.middleware.js";
import * as controller from "./azkar.controller.js";


const router = Router();

// routes الأدمن لازم تيجي قبل /:id
router.get("/admin", authenticate, requireAdmin, controller.listAll);
router.get("/admin/:id", authenticate, requireAdmin, controller.getOne);
router.post("/", authenticate, requireAdmin, controller.create);
router.patch("/:id", authenticate, requireAdmin, controller.update);
router.delete("/:id", authenticate, requireAdmin, controller.remove);

router.get("/", controller.listPublished);
router.get("/:id", controller.getPublished);

export default router;
