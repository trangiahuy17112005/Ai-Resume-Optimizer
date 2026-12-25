import crypto from "node:crypto";

import env from "../config/env";

const GMAIL_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GMAIL_SEND_URL =
  "https://gmail.googleapis.com/gmail/v1/users/me/messages/send";
const REQUEST_TIMEOUT_MS = 10_000;
const TOKEN_EXPIRY_BUFFER_MS = 60_000;

interface JsonRecord {
  [key: string]: unknown;
}

interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

interface ResetEmailContent {
  subject: string;
  html: string;
  text: string;
}

interface RawEmailMessage extends EmailMessage {
  from: string;
}

let gmailAccessToken: string | null = null;
let gmailAccessTokenExpiresAt = 0;

function asRecord(value: unknown): JsonRecord | null {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  return value as JsonRecord;
}

function getMailFrom(): string {
  return env.mailFrom.trim() || env.gmailUser.trim();
}

// Only configure Gmail API delivery when every credential is available.
function isGmailApiConfigured(): boolean {
  return Boolean(
    env.gmailClientId &&
      env.gmailClientSecret &&
      env.gmailRefreshToken &&
      getMailFrom()
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function encodeHeaderValue(value: string): string {
  const text = sanitizeHeader(value);

  if (/^[\x20-\x7E]*$/.test(text)) {
    return text;
  }

  return `=?UTF-8?B?${Buffer.from(text, "utf8").toString("base64")}?=`;
}

function buildGmailRawMessage(message: RawEmailMessage): string {
  const boundary = `cvanta-${Date.now()}-${crypto
    .randomBytes(8)
    .toString("hex")}`;
  const from = sanitizeHeader(message.from);
  const to = sanitizeHeader(message.to);
  const match = /<([^>]+)>/.exec(from);
  const fromEmail = match ? match[1].trim() : from;
  const atIndex = fromEmail.indexOf("@");
  const fromDomain = atIndex >= 0 ? fromEmail.slice(atIndex + 1) : "localhost";
  const lines = [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${encodeHeaderValue(message.subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${fromDomain}>`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(message.text, "utf8").toString("base64"),
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(message.html, "utf8").toString("base64"),
    `--${boundary}--`,
    "",
  ];

  return Buffer.from(lines.join("\r\n"), "utf8").toString("base64url");
}

// Reuse Gmail access tokens until shortly before they expire.
async function getGmailAccessToken(): Promise<string> {
  if (
    gmailAccessToken !== null &&
    Date.now() < gmailAccessTokenExpiresAt - TOKEN_EXPIRY_BUFFER_MS
  ) {
    return gmailAccessToken;
  }

  const response = await fetch(GMAIL_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: new URLSearchParams({
      client_id: env.gmailClientId,
      client_secret: env.gmailClientSecret,
      refresh_token: env.gmailRefreshToken,
      grant_type: "refresh_token",
    }).toString(),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      `Gmail OAuth token request failed (${response.status})`
    );
  }

  const record = asRecord(data);
  const accessToken = record ? record.access_token : undefined;

  if (typeof accessToken !== "string" || accessToken.length === 0) {
    throw new Error("Gmail OAuth token response did not include access_token");
  }

  const expiresInRaw = record ? record.expires_in : undefined;
  const expiresIn =
    typeof expiresInRaw === "number" && Number.isFinite(expiresInRaw)
      ? expiresInRaw
      : 3600;

  gmailAccessToken = accessToken;
  gmailAccessTokenExpiresAt = Date.now() + expiresIn * 1000;

  return accessToken;
}

async function sendViaGmailApi(message: EmailMessage): Promise<void> {
  const from = getMailFrom();

  if (!from) {
    throw new Error("MAIL_FROM or GMAIL_USER is required for Gmail API");
  }

  const accessToken = await getGmailAccessToken();
  const raw = buildGmailRawMessage({
    ...message,
    from,
  });
  const response = await fetch(GMAIL_SEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ raw }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");

    if (response.status === 401) {
      gmailAccessToken = null;
      gmailAccessTokenExpiresAt = 0;
    }

    throw new Error(
      `Gmail API send failed (${response.status}): ${detail.slice(0, 300)}`
    );
  }
}

function buildResetEmailContent(
  userName: string,
  resetUrl: string
): ResetEmailContent {
  const safeName = escapeHtml(userName.trim() || "there");
  const safeUrl = escapeHtml(resetUrl);
  const plainName = userName.trim() || "there";
  const year = new Date().getFullYear();

  return {
    subject: "Reset your CV Anta password",
    html: `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  </head>
  <body style="margin: 0; padding: 24px 12px; background: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color: #0f172a; line-height: 1.6;">
    <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
      <div style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff; padding: 28px 32px;">
        <div style="font-size: 13px; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.85;">CV Anta</div>
        <h1 style="margin: 10px 0 0; font-size: 26px; line-height: 1.25;">Reset your password</h1>
      </div>
      <div style="padding: 30px 32px;">
        <p style="margin: 0 0 16px;">Hi ${safeName},</p>
        <p style="margin: 0 0 20px;">We received a request to reset the password for your CV Anta account. Click the button below to choose a new password.</p>
        <div style="margin: 24px 0;">
          <a href="${safeUrl}" style="display: inline-block; background: #2563eb; color: #ffffff; text-decoration: none; padding: 13px 24px; border-radius: 12px; font-weight: 600;">Reset password</a>
        </div>
        <p style="margin: 0 0 12px; font-size: 14px; color: #475569;">This link expires in 15 minutes and can only be used once.</p>
        <p style="margin: 0 0 16px; font-size: 14px; color: #475569;">If you didn't request this, you can safely ignore this email. Your password will stay unchanged.</p>
        <p style="margin: 0; font-size: 13px; color: #64748b; word-break: break-all;">If the button doesn't work, copy this link:<br />${safeUrl}</p>
      </div>
      <div style="padding: 18px 32px; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b;">
        &copy; ${year} CV Anta. This is an automated email, please do not reply.
      </div>
    </div>
  </body>
</html>`,
    text: `Hi ${plainName},

We received a request to reset the password for your CV Anta account.

Reset your password using this link:
${resetUrl}

This link expires in 15 minutes and can only be used once.

If you didn't request this, you can safely ignore this email. Your password will stay unchanged.

The CV Anta Team

---
This is an automated email. Please do not reply.
(c) ${year} CV Anta. All rights reserved.`,
  };
}

// Send a reset link through Gmail API; in development log it when unconfigured.
export async function sendPasswordResetEmail(
  email: string,
  resetToken: string,
  userName: string
): Promise<void> {
  const resetUrl = `${env.frontendUrl}/reset-password?token=${encodeURIComponent(
    resetToken
  )}`;
  const content = buildResetEmailContent(userName, resetUrl);

  if (!isGmailApiConfigured()) {
    if (env.isProd) {
      throw new Error("Gmail API is not configured for password reset emails");
    }

    console.log("\n===== CV ANTA PASSWORD RESET (DEV) =====");
    console.log("To:", email);
    console.log("Reset URL:", resetUrl);
    console.log("=========================================\n");
    return;
  }

  await sendViaGmailApi({
    to: email,
    subject: content.subject,
    html: content.html,
    text: content.text,
  });
}
