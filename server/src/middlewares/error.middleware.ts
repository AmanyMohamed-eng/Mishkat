import { ZodError } from "zod";
import type { Request, Response, NextFunction } from "express";

import mongoose from "mongoose";

export const errorHandler = (
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  console.error(error);

  if (error instanceof ZodError) {
    res.status(400).json({ success: false, message: "Validation failed", errors: error.issues });
    return;
  }

  if (error instanceof Error && error.message === "EMAIL_ALREADY_EXISTS") {
    res.status(409).json({
      success: false,
      message: "Email is already registered",
    });
    return;
  }

  if (error instanceof Error && error.message === "INVALID_CREDENTIALS") {
    res.status(401).json({
      success: false,
      message: "Invalid email or password",
    });
    return;
  }

  if (error instanceof Error && error.message === "ACCOUNT_DISABLED") {
    res.status(403).json({
      success: false,
      message: "This account is disabled",
    });
    return;
  }

  if (error instanceof mongoose.Error.ValidationError) {
    res.status(400).json({
      success: false,
      message: "Database validation failed",
    });
    return;
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  ) {
    res.status(409).json({
      success: false,
      message: "Duplicate record",
    });
    return;
  }

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};
