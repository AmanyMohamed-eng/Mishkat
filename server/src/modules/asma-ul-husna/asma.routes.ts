import { Router } from "express";

import {
  getAsmaNames,
  getAsmaName,
  searchAsmaNames,
} from "./asma.controller.js";

const router = Router();

router.get("/", getAsmaNames);
router.get("/search", searchAsmaNames);
router.get("/:order", getAsmaName);

export default router;
