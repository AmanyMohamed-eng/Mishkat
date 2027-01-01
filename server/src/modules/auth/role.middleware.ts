import type { Response, NextFunction } from "express";
import User from "../users/user.model.js";
import type { AuthenticatedRequest } from "./auth.middleware.js";

export const requireAdmin = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById(req.userId);
    if (!user?.isActive || user.role !== "admin") {
      res.status(403).json({ success: false, message: "Forbidden" });
      return;
    }
    next();
  } catch (error) {
    next(error);
  }
};
