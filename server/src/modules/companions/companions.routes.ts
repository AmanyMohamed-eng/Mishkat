import { Router } from "express";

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
