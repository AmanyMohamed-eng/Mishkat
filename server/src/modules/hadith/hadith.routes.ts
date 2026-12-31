import { Router } from "express";

import {
  getBooks,
  getCategories,
  getHadithDetails,
  getHadithList,
} from "./hadith.controller.js";

const router = Router();

router.get("/categories", getCategories);

router.get("/books", getBooks);

router.get("/", getHadithList);

router.get("/:id", getHadithDetails);

export default router;
