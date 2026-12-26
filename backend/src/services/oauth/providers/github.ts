import env from "../../../config/env";
import { OAuthFlowError } from "../errors";
import { asRecord, fetchJson } from "../http";
import type {
  OAuthAuthorizeParams,
  OAuthProfile,
  OAuthProvider,
  OAuthTokenParams,
} from "../providerContract";

const AUTHORIZE_URL = "https://github.com/login/oauth/authorize";
const TOKEN_URL = "https://github.com/login/oauth/access_token";
const USER_URL = "https://api.github.com/user";
const USER_EMAILS_URL = "https://api.github.com/user/emails";

interface GithubTokenResponse {
  access_token?: unknown;
  error?: unknown;
  error_description?: unknown;
}

interface GithubUserResponse {
  id?: unknown;
  login?: unknown;
  name?: unknown;
  avatar_url?: unknown;
}

const githubProvider: OAuthProvider = {
  key: "github",

  isConfigured(): boolean {
    return Boolean(
      env.githubClientId && env.githubClientSecret && env.githubCallbackUrl
    );
  },

  buildAuthUrl({ state, redirectUri }: OAuthAuthorizeParams): string {
    const params = new URLSearchParams({
      client_id: env.githubClientId,
      redirect_uri: redirectUri,
      scope: "read:user user:email",
      state,
    });

    return `${AUTHORIZE_URL}?${params.toString()}`;
  },

  async exchangeCode({ code, redirectUri }: OAuthTokenParams): Promise<string> {
    const data = await fetchJson<GithubTokenResponse>(
      TOKEN_URL,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
        body: new URLSearchParams({
          code,
          client_id: env.githubClientId,
          client_secret: env.githubClientSecret,
          redirect_uri: redirectUri,
        }).toString(),
      },
      "GitHub token exchange"
    );

    if (data.error || typeof data.access_token !== "string" || !data.access_token) {
      const detail =
        typeof data.error_description === "string"
          ? data.error_description
          : typeof data.error === "string"
            ? data.error
            : "no access_token";

      throw new Error(`GitHub token exchange failed: ${detail}`);
    }

    return data.access_token;
  },

  async fetchProfile(accessToken: string): Promise<OAuthProfile> {
    const headers = {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "CV-Anta",
      "X-GitHub-Api-Version": "2022-11-28",
    };
    const profile = await fetchJson<GithubUserResponse>(
      USER_URL,
      { headers },
      "GitHub user request"
    );
    const emails = await fetchJson<unknown>(
      USER_EMAILS_URL,
      { headers },
      "GitHub user emails request"
    );

    if (
      typeof profile.id !== "string" &&
      typeof profile.id !== "number"
    ) {
      throw new OAuthFlowError(
        "oauth_failed",
        "GitHub profile is missing required fields"
      );
    }

    if (!Array.isArray(emails)) {
      throw new OAuthFlowError(
        "oauth_email_unavailable",
        "GitHub account has no primary verified email"
      );
    }

    let primaryEmail = "";

    for (const entry of emails) {
      const record = asRecord(entry);

      if (
        record &&
        record.primary === true &&
        record.verified === true &&
        typeof record.email === "string" &&
        record.email.trim()
      ) {
        primaryEmail = record.email.trim();
        break;
      }
    }

    if (!primaryEmail) {
      throw new OAuthFlowError(
        "oauth_email_unavailable",
        "GitHub account has no primary verified email"
      );
    }

    const email = primaryEmail.toLowerCase();
    const emailPrefix = email.includes("@")
      ? email.slice(0, email.indexOf("@"))
      : email;
    const loginName =
      typeof profile.login === "string" ? profile.login.trim() : "";
    const displayName =
      typeof profile.name === "string" ? profile.name.trim() : "";
    const rawName = displayName || loginName || emailPrefix;
    const provider: OAuthProfile = {
      provider: "github",
      providerId: String(profile.id),
      email,
      name: rawName.slice(0, 80),
    };

    if (typeof profile.avatar_url === "string" && profile.avatar_url.trim()) {
      provider.avatar = profile.avatar_url.trim().slice(0, 500);
    }

    return provider;
  },
};

export default githubProvider;
