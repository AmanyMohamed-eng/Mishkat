import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import authRoutes from "./modules/auth/auth.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import quranRoutes from "./modules/quran/quran.routes.js";
import asmaRoutes from "./modules/asma-ul-husna/asma.routes.js";
import duaRoutes from "./modules/duas/dua.routes.js";
import hadithRoutes from "./modules/hadith/hadith.routes.js";
import seerahRoutes from "./modules/seerah/seerah.routes.js";
import companionsRoutes from "./modules/companions/companions.routes.js";

import azkarRoutes from "./modules/azkar/azkar.routes.js";
import rateLimit from "express-rate-limit";

import { libraryRouter } from "./modules/library/library.routes.js";
import meRoutes from "./modules/me/me.routes.js";
import searchRoutes from "./modules/search/search.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";

const app = express();

// Security
app.use(helmet());

// CORS
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  }),
);

// Body Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/v1/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 50 }), authRoutes);
app.use("/api/v1/azkar", azkarRoutes);
app.use("/api/v1/quran", quranRoutes);
app.use("/api/v1/asma", asmaRoutes);
app.use("/api/v1/duas", duaRoutes);
app.use("/api/v1/hadith", hadithRoutes);
app.use("/api/v1/seerah", seerahRoutes);
app.use("/api/v1/companions", companionsRoutes);

app.use("/api/v1/prophets", libraryRouter("prophet"));
app.use("/api/v1/tabiun", libraryRouter("tabii"));
app.use("/api/v1/places", libraryRouter("place"));
app.use("/api/v1/sunnah", libraryRouter("sunnah"));
app.use("/api/v1/me", meRoutes);
app.use("/api/v1/search", searchRoutes);
app.use("/api/v1/admin", adminRoutes);

// Health Check
app.get("/api/v1/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Mishkat API is running",
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

app.use(errorHandler);

export default app;
