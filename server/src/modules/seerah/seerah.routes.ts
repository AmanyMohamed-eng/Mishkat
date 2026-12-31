import { Router } from "express";

import {
  getPeriods,
  getPeriodDetails,
  getEvents,
  getEventDetails,
  getEventDetailsBySlug,
  getPeriodEvents,
} from "./seerah.controller.js";

const router = Router();

router.get("/periods", getPeriods);
router.get("/periods/:slug", getPeriodDetails);
router.get("/periods/:slug/events", getPeriodEvents);

router.get("/events", getEvents);
router.get("/events/slug/:slug", getEventDetailsBySlug);
router.get("/events/:id", getEventDetails);

export default router;
