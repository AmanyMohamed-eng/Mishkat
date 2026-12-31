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
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/quran", quranRoutes);
app.use("/api/v1/asma", asmaRoutes);
app.use("/api/v1/duas", duaRoutes);
app.use("/api/v1/hadith", hadithRoutes);
app.use("/api/v1/seerah", seerahRoutes);
app.use("/api/v1/companions", companionsRoutes);

// Health Check
app.get("/v1/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Mishkat API is running",
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

app.use(errorHandler);

export default app;
