import env from "../../../config/env";
import { OAuthFlowError } from "../errors";
import { fetchJson } from "../http";
import type {
  OAuthAuthorizeParams,
  OAuthProfile,
  OAuthProvider,
  OAuthTokenParams,
} from "../providerContract";

const AUTHORIZE_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const USERINFO_URL = "https://www.googleapis.com/oauth2/v3/userinfo";

interface GoogleTokenResponse {
  access_token?: unknown;
}

interface GoogleProfileResponse {
  sub?: unknown;
  email?: unknown;
  email_verified?: unknown;
  name?: unknown;
  picture?: unknown;
}

const googleProvider: OAuthProvider = {
  key: "google",

  isConfigured(): boolean {
    return Boolean(
      env.googleOAuthClientId &&
        env.googleOAuthClientSecret &&
        env.googleCallbackUrl
    );
  },

  buildAuthUrl({ state, redirectUri }: OAuthAuthorizeParams): string {
    const params = new URLSearchParams({
      client_id: env.googleOAuthClientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
      prompt: "select_account",
    });

    return `${AUTHORIZE_URL}?${params.toString()}`;
  },

  async exchangeCode({ code, redirectUri }: OAuthTokenParams): Promise<string> {
    const data = await fetchJson<GoogleTokenResponse>(
      TOKEN_URL,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
        body: new URLSearchParams({
          code,
          client_id: env.googleOAuthClientId,
          client_secret: env.googleOAuthClientSecret,
          redirect_uri: redirectUri,
          grant_type: "authorization_code",
        }).toString(),
      },
      "Google token exchange"
    );

    if (typeof data.access_token !== "string" || !data.access_token) {
      throw new Error("Google token exchange returned no access_token");
    }

    return data.access_token;
  },

  async fetchProfile(accessToken: string): Promise<OAuthProfile> {
    const data = await fetchJson<GoogleProfileResponse>(
      USERINFO_URL,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: "application/json",
        },
      },
      "Google userinfo"
    );

    if (data.email_verified !== true || typeof data.email !== "string") {
      throw new OAuthFlowError(
        "oauth_failed",
        "Google account email is not verified"
      );
    }

    const email = data.email.trim().toLowerCase();

    if (!email || typeof data.sub !== "string" || !data.sub) {
      throw new OAuthFlowError(
        "oauth_failed",
        "Google profile is missing required fields"
      );
    }

    const emailPrefix = email.includes("@")
      ? email.slice(0, email.indexOf("@"))
      : email;
    const rawName =
      typeof data.name === "string" && data.name.trim()
        ? data.name.trim()
        : emailPrefix;
    const profile: OAuthProfile = {
      provider: "google",
      providerId: data.sub,
      email,
      name: rawName.slice(0, 80),
    };

    if (typeof data.picture === "string" && data.picture.trim()) {
      profile.avatar = data.picture.trim().slice(0, 500);
    }

    return profile;
  },
};

export default googleProvider;
