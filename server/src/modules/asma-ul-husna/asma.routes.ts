import { Router } from "express";
import { authenticate } from "../auth/auth.middleware.js";
import { requireAdmin } from "../auth/role.middleware.js";
import {
  adminListAsmaNamesController,
  adminGetAsmaNameController,
  createAsmaNameController,
  updateAsmaNameController,
  deleteAsmaNameController,
} from "./asma.admin.controller.js";
import {
  getAsmaNames,
  getAsmaName,
  searchAsmaNames,
} from "./asma.controller.js";

const router = Router();

router.use("/admin", authenticate, requireAdmin);
router.get("/admin", adminListAsmaNamesController);
router.get("/admin/:id", adminGetAsmaNameController);
router.post("/admin", createAsmaNameController);
router.patch("/admin/:id", updateAsmaNameController);
router.delete("/admin/:id", deleteAsmaNameController);

router.get("/", getAsmaNames);
router.get("/search", searchAsmaNames);
router.get("/:order", getAsmaName);

export default router;
