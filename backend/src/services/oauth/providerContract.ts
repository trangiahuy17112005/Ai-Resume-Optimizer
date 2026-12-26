export type OAuthProviderKey = "google" | "github";

export interface OAuthProfile {
  provider: OAuthProviderKey;
  providerId: string;
  email: string;
  name: string;
  avatar?: string;
}

export interface OAuthAuthorizeParams {
  state: string;
  redirectUri: string;
}

export interface OAuthTokenParams {
  code: string;
  redirectUri: string;
}

export interface OAuthProvider {
  readonly key: OAuthProviderKey;

  isConfigured(): boolean;

  buildAuthUrl(params: OAuthAuthorizeParams): string;

  exchangeCode(params: OAuthTokenParams): Promise<string>;

  fetchProfile(accessToken: string): Promise<OAuthProfile>;
}
