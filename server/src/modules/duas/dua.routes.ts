import { Router } from "express";

import { getCategories, getDuas, getDua } from "./dua.controller.js";

const router = Router();

router.get("/categories", getCategories);
router.get("/", getDuas);
router.get("/:id", getDua);

export default router;
