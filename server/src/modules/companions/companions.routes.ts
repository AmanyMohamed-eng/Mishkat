import { Router } from "express";

import { authenticate } from "../auth/auth.middleware.js";
import { requireAdmin } from "../auth/role.middleware.js";
import {
  listCompanionsAdmin, getCompanionAdmin, createCompanionAdmin, updateCompanionAdmin, deleteCompanionAdmin,
  listCategoriesAdmin, getCategoryAdmin, createCategoryAdmin, updateCategoryAdmin, deleteCategoryAdmin,
  listEventsAdmin, getEventAdmin, createEventAdmin, updateEventAdmin, deleteEventAdmin,
} from "./companions.admin.controller.js";

import {
  getCompanions,
  getCompanionDetails,
  getCategories,
  getCategoryDetails,
  getCategoryCompanions,
  getCompanionEvents,
  getRelatedCompanions,
} from "./companions.controller.js";

const router = Router();

router.use("/admin", authenticate, requireAdmin);

router.get("/admin", listCompanionsAdmin);
router.get("/admin/:id", getCompanionAdmin);
router.post("/admin", createCompanionAdmin);
router.patch("/admin/:id", updateCompanionAdmin);
router.delete("/admin/:id", deleteCompanionAdmin);

router.get("/admin/categories", listCategoriesAdmin);
router.get("/admin/categories/:id", getCategoryAdmin);
router.post("/admin/categories", createCategoryAdmin);
router.patch("/admin/categories/:id", updateCategoryAdmin);
router.delete("/admin/categories/:id", deleteCategoryAdmin);

router.get("/admin/events", listEventsAdmin);
router.get("/admin/events/:id", getEventAdmin);
router.post("/admin/events", createEventAdmin);
router.patch("/admin/events/:id", updateEventAdmin);
router.delete("/admin/events/:id", deleteEventAdmin);

// Categories
router.get("/categories", getCategories);
router.get("/categories/:slug", getCategoryDetails);
router.get("/category/:slug", getCategoryCompanions);

// Search and listing
router.get("/search", getCompanions);
router.get("/", getCompanions);

// Companion sub-resources
router.get("/:slug/events", getCompanionEvents);
router.get("/:slug/related", getRelatedCompanions);

// Companion details - keep this last
router.get("/:slug", getCompanionDetails);

export default router;
