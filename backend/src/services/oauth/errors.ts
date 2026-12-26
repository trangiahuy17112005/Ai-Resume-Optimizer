export type OAuthFlowErrorCode =
  | "oauth_failed"
  | "oauth_email_unavailable"
  | "oauth_account_disabled";

export class OAuthFlowError extends Error {
  readonly code: OAuthFlowErrorCode;

  constructor(code: OAuthFlowErrorCode, message: string) {
    super(message);
    this.name = "OAuthFlowError";
    this.code = code;
  }
}
