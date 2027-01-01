import { Router } from "express";
import { authenticate } from "../auth/auth.middleware.js";
import { requireAdmin } from "../auth/role.middleware.js";
import {
  getCategories,
  getDuas,
  getDua,
  adminListDuasController,
  adminGetDuaController,
  createDuaController,
  updateDuaController,
  deleteDuaController,\n  adminListDuaCategoriesController,\n  adminGetDuaCategoryController,\n  createDuaCategoryController,\n  updateDuaCategoryController,\n  deleteDuaCategoryController,
} from "./dua.controller.js";

const router = Router();

// Admin routes must be registered before the public /:id route.\nrouter.get("/admin/categories", authenticate, requireAdmin, adminListDuaCategoriesController);\nrouter.get("/admin/categories/:id", authenticate, requireAdmin, adminGetDuaCategoryController);\nrouter.post("/admin/categories", authenticate, requireAdmin, createDuaCategoryController);\nrouter.patch("/admin/categories/:id", authenticate, requireAdmin, updateDuaCategoryController);\nrouter.delete("/admin/categories/:id", authenticate, requireAdmin, deleteDuaCategoryController);
router.get("/admin", authenticate, requireAdmin, adminListDuasController);
router.get("/admin/:id", authenticate, requireAdmin, adminGetDuaController);
router.post("/admin", authenticate, requireAdmin, createDuaController);
router.patch("/admin/:id", authenticate, requireAdmin, updateDuaController);
router.delete("/admin/:id", authenticate, requireAdmin, deleteDuaController);

router.get("/categories", getCategories);
router.get("/", getDuas);
router.get("/:id", getDua);

export default router;
