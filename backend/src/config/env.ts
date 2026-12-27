import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

interface AppConfig {
  nodeEnv: string;
  port: number;
  mongoUri: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  refreshTokenSecret: string;
  refreshTokenTtlDays: number;
  cookieName: string;
  refreshCookieName: string;
  clientOrigins: string[];
  frontendUrl: string;
  backendUrl: string;
  googleOAuthClientId: string;
  googleOAuthClientSecret: string;
  googleCallbackUrl: string;
  githubClientId: string;
  githubClientSecret: string;
  githubCallbackUrl: string;
  gmailClientId: string;
  gmailClientSecret: string;
  gmailRefreshToken: string;
  gmailUser: string;
  mailFrom: string;
  uploadDir: string;
  maxUploadMb: number;
  cloudinaryCloudName: string;
  cloudinaryApiKey: string;
  cloudinaryApiSecret: string;
  cloudinaryFolder: string;
  geminiApiKey: string;
  geminiModel: string;
  geminiFallbackModels: string[];
  groqApiKey: string;
  groqModel: string;
  trustProxy: number | false | string;
  adminEmails: string[];
  isProd: boolean;
}

// Read a required env var after the presence check below.
function getEnv(name: string): string {
  const value = process.env[name];

  if (value == null) {
    throw new Error(`Missing required env var: ${name}`);
  }

  return value;
}

// Parse TRUST_PROXY into an Express trust proxy setting; disabled by default.
function parseTrustProxy(raw: string | undefined): number | false | string {
  if (!raw) {
    return false;
  }

  const value = raw.trim();

  if (value.length === 0 || value.toLowerCase() === "false") {
    return false;
  }

  if (value.toLowerCase() === "true") {
    return 1;
  }

  const hops = Number(value);

  if (Number.isInteger(hops) && hops >= 0) {
    return hops;
  }

  return value;
}

const required: string[] = [
  "MONGO_URI",
  "JWT_SECRET",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];
const missing: string[] = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  console.error(`Missing required env vars: ${missing.join(", ")}`);
  process.exit(1);
}

const nodeEnv = process.env.NODE_ENV || "development";
const isProd = nodeEnv === "production";
const port = Number(process.env.PORT) || 5000;
const jwtSecret = getEnv("JWT_SECRET");
const refreshTokenSecret =
  process.env.REFRESH_TOKEN_SECRET || (isProd ? "" : jwtSecret);

if (!refreshTokenSecret) {
  console.error("Missing required env var in production: REFRESH_TOKEN_SECRET");
  process.exit(1);
}

const refreshTokenTtlDays = Number(process.env.REFRESH_TOKEN_TTL_DAYS) || 7;
const maxUploadMb = Number(process.env.MAX_UPLOAD_MB) || 5;
const uploadDir = path.resolve(
  __dirname,
  "../..",
  process.env.UPLOAD_DIR || "uploads/resumes"
);
const cloudinaryFolder =
  (process.env.CLOUDINARY_FOLDER || "cv-anta/resumes").trim() ||
  "cv-anta/resumes";
const clientOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173,http://localhost:5174")
  .split(",")
  .map((origin) => origin.trim())
  .filter((origin) => origin.length > 0);
const adminEmails = (process.env.ADMIN_EMAILS || "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter((email) => email.length > 0);

const frontendUrl = (
  process.env.FRONTEND_URL ||
  clientOrigins[0] ||
  "http://localhost:5173"
).replace(/\/+$/, "");
const backendUrl = (
  process.env.BACKEND_URL ||
  (isProd ? "" : `http://localhost:${port}`)
).replace(/\/+$/, "");
const googleCallbackUrl =
  process.env.GOOGLE_CALLBACK_URL ||
  (backendUrl ? `${backendUrl}/api/auth/google/callback` : "");
const githubCallbackUrl =
  process.env.GITHUB_CALLBACK_URL ||
  (backendUrl ? `${backendUrl}/api/auth/github/callback` : "");

const env: AppConfig = {
  nodeEnv,
  port,
  mongoUri: getEnv("MONGO_URI"),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "15m",
  refreshTokenSecret,
  refreshTokenTtlDays,
  cookieName: process.env.COOKIE_NAME || "arr_token",
  refreshCookieName: process.env.REFRESH_COOKIE_NAME || "arr_refresh",
  clientOrigins,
  frontendUrl,
  backendUrl,
  googleOAuthClientId: process.env.GOOGLE_CLIENT_ID || "",
  googleOAuthClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  googleCallbackUrl,
  githubClientId: process.env.GITHUB_CLIENT_ID || "",
  githubClientSecret: process.env.GITHUB_CLIENT_SECRET || "",
  githubCallbackUrl,
  gmailClientId: process.env.GMAIL_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || "",
  gmailClientSecret:
    process.env.GMAIL_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET || "",
  gmailRefreshToken: process.env.GMAIL_REFRESH_TOKEN || "",
  gmailUser: process.env.GMAIL_USER || process.env.GOOGLE_USER || "",
  mailFrom:
    process.env.MAIL_FROM ||
    process.env.GMAIL_USER ||
    process.env.GOOGLE_USER ||
    "",
  uploadDir,
  maxUploadMb,
  cloudinaryCloudName: getEnv("CLOUDINARY_CLOUD_NAME"),
  cloudinaryApiKey: getEnv("CLOUDINARY_API_KEY"),
  cloudinaryApiSecret: getEnv("CLOUDINARY_API_SECRET"),
  cloudinaryFolder,
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  geminiFallbackModels: (process.env.GEMINI_FALLBACK_MODELS || "")
    .split(",")
    .map((model) => model.trim())
    .filter((model) => model.length > 0),
  groqApiKey: process.env.GROQ_API_KEY || "",
  groqModel: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
  trustProxy: parseTrustProxy(process.env.TRUST_PROXY),
  adminEmails,
  isProd,
};

export default env;
