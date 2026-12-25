import type { Request, Response } from "express";

import env from "../config/env";
import { getProvider } from "../services/oauth/registry";
import { OAuthFlowError } from "../services/oauth/errors";
import {
  findOrLinkOrCreateUser,
  issueOAuthExchangeCode,
} from "../services/oauth/oauth.service";
import type { OAuthProviderKey } from "../services/oauth/providerContract";
import { issueState, verifyState } from "../services/oauth/stateService";
import asyncHandler from "../utils/asyncHandler";

function loginRedirectUrl(error: string, provider: OAuthProviderKey): string {
  const url = new URL(`${env.frontendUrl}/login`);
  url.searchParams.set("error", error);
  url.searchParams.set("provider", provider);
  return url.toString();
}

function callbackRedirectUri(provider: OAuthProviderKey): string {
  return provider === "google"
    ? env.googleCallbackUrl
    : env.githubCallbackUrl;
}

async function startOAuth(
  res: Response,
  providerKey: OAuthProviderKey
): Promise<void> {
  try {
    const provider = getProvider(providerKey);

    if (!provider.isConfigured()) {
      console.error(`${providerKey} OAuth is not configured`);
      res.redirect(loginRedirectUrl("oauth_not_configured", providerKey));
      return;
    }

    const state = issueState(res, providerKey);
    const authUrl = provider.buildAuthUrl({
      state,
      redirectUri: callbackRedirectUri(providerKey),
    });

    res.redirect(authUrl);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Failed to start ${providerKey} OAuth:`, message);
    res.redirect(loginRedirectUrl("oauth_failed", providerKey));
  }
}

async function handleOAuthCallback(
  req: Request,
  res: Response,
  providerKey: OAuthProviderKey
): Promise<void> {
  try {
    if (!verifyState(req, res, providerKey)) {
      console.error(`${providerKey} OAuth state validation failed`);
      res.redirect(loginRedirectUrl("oauth_state_invalid", providerKey));
      return;
    }

    const queryError = req.query.error;

    if (queryError === "access_denied") {
      res.redirect(loginRedirectUrl("oauth_cancelled", providerKey));
      return;
    }

    const provider = getProvider(providerKey);

    if (!provider.isConfigured()) {
      console.error(`${providerKey} OAuth is not configured`);
      res.redirect(loginRedirectUrl("oauth_not_configured", providerKey));
      return;
    }

    const code = req.query.code;
    const hasProviderError = queryError !== undefined && queryError !== "";

    if (
      hasProviderError ||
      typeof code !== "string" ||
      code.length === 0
    ) {
      console.error(
        `${providerKey} OAuth callback was cancelled or returned no code`
      );
      res.redirect(loginRedirectUrl("oauth_failed", providerKey));
      return;
    }

    const accessToken = await provider.exchangeCode({
      code,
      redirectUri: callbackRedirectUri(providerKey),
    });
    const profile = await provider.fetchProfile(accessToken);
    const user = await findOrLinkOrCreateUser(profile);
    const exchangeCode = await issueOAuthExchangeCode(user);
    const callbackUrl = new URL(`${env.frontendUrl}/auth/callback`);
    callbackUrl.searchParams.set("code", exchangeCode);

    res.redirect(callbackUrl.toString());
  } catch (error) {
    const errorCode =
      error instanceof OAuthFlowError ? error.code : "oauth_failed";
    const message = error instanceof Error ? error.message : String(error);

    console.error(`${providerKey} OAuth callback failed:`, message);
    res.redirect(loginRedirectUrl(errorCode, providerKey));
  }
}

export const startGoogle = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    await startOAuth(res, "google");
  }
);

export const startGithub = asyncHandler(
  async (_req: Request, res: Response): Promise<void> => {
    await startOAuth(res, "github");
  }
);

export const googleCallback = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    await handleOAuthCallback(req, res, "google");
  }
);

export const githubCallback = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    await handleOAuthCallback(req, res, "github");
  }
);
