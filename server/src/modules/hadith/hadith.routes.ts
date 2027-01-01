import { Router } from "express";
import { authenticate } from "../auth/auth.middleware.js";
import { requireAdmin } from "../auth/role.middleware.js";

import {
  getBooks,
  getCategories,
  getHadithDetails,
  getHadithList,\n  adminListHadithController, adminGetHadithController, createHadithController, updateHadithController, deleteHadithController,\n  adminListHadithCategoriesController, adminGetHadithCategoryController, createHadithCategoryController, updateHadithCategoryController, deleteHadithCategoryController,\n  adminListHadithBooksController, adminGetHadithBookController, createHadithBookController, updateHadithBookController, deleteHadithBookController,
} from "./hadith.controller.js";

const router = Router();\n\nrouter.use("/admin", authenticate, requireAdmin);\nrouter.get("/admin/categories", adminListHadithCategoriesController);\nrouter.get("/admin/categories/:id", adminGetHadithCategoryController);\nrouter.post("/admin/categories", createHadithCategoryController);\nrouter.patch("/admin/categories/:id", updateHadithCategoryController);\nrouter.delete("/admin/categories/:id", deleteHadithCategoryController);\nrouter.get("/admin/books", adminListHadithBooksController);\nrouter.get("/admin/books/:id", adminGetHadithBookController);\nrouter.post("/admin/books", createHadithBookController);\nrouter.patch("/admin/books/:id", updateHadithBookController);\nrouter.delete("/admin/books/:id", deleteHadithBookController);\nrouter.get("/admin", adminListHadithController);\nrouter.get("/admin/:id", adminGetHadithController);\nrouter.post("/admin", createHadithController);\nrouter.patch("/admin/:id", updateHadithController);\nrouter.delete("/admin/:id", deleteHadithController);

router.get("/categories", getCategories);

router.get("/books", getBooks);

router.get("/", getHadithList);

router.get("/:id", getHadithDetails);

export default router;
