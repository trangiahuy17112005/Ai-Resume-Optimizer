import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import morgan from "morgan";

import env from "./config/env";
import { connectDB } from "./config/db";
import { notFound, errorHandler } from "./middleware/errorHandler";
import { verifyOrigin } from "./middleware/originGuard";
import adminRouter from "./routes/admin";
import authRouter from "./routes/auth";
import atsRouter from "./routes/ats";
import coverLettersRouter from "./routes/coverLetters";
import dashboardRouter from "./routes/dashboard";
import healthRouter from "./routes/health";
import historyRouter from "./routes/history";
import insightsRouter from "./routes/insights";
import interviewsRouter from "./routes/interviews";
import resumesRouter from "./routes/resumes";
import versionsRouter from "./routes/versions";
import { bootstrapAdmins } from "./services/admin.service";

const app = express();

app.set("trust proxy", env.trustProxy);
app.use(helmet());
app.use(
  cors({
    origin: env.clientOrigins,
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
app.use(verifyOrigin);
if (!env.isProd) app.use(morgan("dev"));

app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/resumes", resumesRouter);
app.use("/api/versions", versionsRouter);
app.use("/api/history", historyRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/insights", insightsRouter);
app.use("/api/ats", atsRouter);
app.use("/api/cover-letters", coverLettersRouter);
app.use("/api/interviews", interviewsRouter);

app.use(notFound);
app.use(errorHandler);

async function start(): Promise<void> {
  try {
    await connectDB();
    await bootstrapAdmins();
    app.listen(env.port, () => {
      console.log(`Server listening on http://localhost:${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : err;
    console.error("Failed to start server:", message);
    process.exit(1);
  }
}

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
});

start();

export default app;
