import { Router } from "express";
import { authenticate } from "../auth/auth.middleware.js";
import { requireAdmin } from "../auth/role.middleware.js";

import {
  getBooks,
  getCategories,
  getHadithDetails,
  getHadithList,
  adminListHadithController, adminGetHadithController, createHadithController, updateHadithController, deleteHadithController,
  adminListHadithCategoriesController, adminGetHadithCategoryController, createHadithCategoryController, updateHadithCategoryController, deleteHadithCategoryController,
  adminListHadithBooksController, adminGetHadithBookController, createHadithBookController, updateHadithBookController, deleteHadithBookController,
} from "./hadith.controller.js";

const router = Router();

router.use("/admin", authenticate, requireAdmin);
router.get("/admin/categories", adminListHadithCategoriesController);
router.get("/admin/categories/:id", adminGetHadithCategoryController);
router.post("/admin/categories", createHadithCategoryController);
router.patch("/admin/categories/:id", updateHadithCategoryController);
router.delete("/admin/categories/:id", deleteHadithCategoryController);
router.get("/admin/books", adminListHadithBooksController);
router.get("/admin/books/:id", adminGetHadithBookController);
router.post("/admin/books", createHadithBookController);
router.patch("/admin/books/:id", updateHadithBookController);
router.delete("/admin/books/:id", deleteHadithBookController);
router.get("/admin", adminListHadithController);
router.get("/admin/:id", adminGetHadithController);
router.post("/admin", createHadithController);
router.patch("/admin/:id", updateHadithController);
router.delete("/admin/:id", deleteHadithController);

router.get("/categories", getCategories);

router.get("/books", getBooks);

router.get("/", getHadithList);

router.get("/:id", getHadithDetails);

export default router;
