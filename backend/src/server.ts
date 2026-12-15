import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";

import env from "./config/env";
import { connectDB } from "./config/db";
import { notFound, errorHandler } from "./middleware/errorHandler";
import healthRouter from "./routes/health";

const app = express();

app.set("trust proxy", 1);
app.use(
  cors({
    origin: true, // reflect request origin – allows everything while keeping credentials working
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
if (!env.isProd) app.use(morgan("dev"));

app.use("/api/health", healthRouter);

app.use(notFound);
app.use(errorHandler);

async function start(): Promise<void> {
  try {
    await connectDB();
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
