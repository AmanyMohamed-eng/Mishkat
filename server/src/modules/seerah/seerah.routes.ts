import { Router } from "express";
import { authenticate } from "../auth/auth.middleware.js";
import { requireAdmin } from "../auth/role.middleware.js";
import {
  getPeriods,
  getPeriodDetails,
  getEvents,
  getEventDetails,
  getEventDetailsBySlug,
  getPeriodEvents,
  adminListSeerahPeriodsController,
  adminGetSeerahPeriodController,
  createSeerahPeriodController,
  updateSeerahPeriodController,
  deleteSeerahPeriodController,
  adminListSeerahEventsController,
  adminGetSeerahEventController,
  createSeerahEventController,
  updateSeerahEventController,
  deleteSeerahEventController,
} from "./seerah.controller.js";

const router = Router();

router.use("/admin", authenticate, requireAdmin);

router.get("/admin/periods", adminListSeerahPeriodsController);
router.get("/admin/periods/:id", adminGetSeerahPeriodController);
router.post("/admin/periods", createSeerahPeriodController);
router.patch("/admin/periods/:id", updateSeerahPeriodController);
router.delete("/admin/periods/:id", deleteSeerahPeriodController);

router.get("/admin/events", adminListSeerahEventsController);
router.get("/admin/events/:id", adminGetSeerahEventController);
router.post("/admin/events", createSeerahEventController);
router.patch("/admin/events/:id", updateSeerahEventController);
router.delete("/admin/events/:id", deleteSeerahEventController);

router.get("/periods", getPeriods);
router.get("/periods/:slug", getPeriodDetails);
router.get("/periods/:slug/events", getPeriodEvents);

router.get("/events", getEvents);
router.get("/events/slug/:slug", getEventDetailsBySlug);
router.get("/events/:id", getEventDetails);

export default router;
