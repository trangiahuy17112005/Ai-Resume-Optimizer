function providerLabel(provider: string | null): string {
  if (provider === "google") {
    return "Google";
  }

  if (provider === "github") {
    return "GitHub";
  }

  return "";
}

export function oauthErrorMessage(
  error: string | null,
  provider: string | null
): string {
  if (!error) {
    return "";
  }

  const providerName = providerLabel(provider);
  const name = providerName.length > 0 ? providerName : "your provider";

  switch (error) {
    case "oauth_cancelled":
      return "Sign-in was cancelled. You can try again whenever you're ready.";
    case "oauth_state_invalid":
      return "Your sign-in session expired or could not be verified. Please try again.";
    case "oauth_email_unavailable":
      return `${name} didn't share a verified primary email address. Use email and password, or update your email with ${providerName.length > 0 ? providerName : "the provider"} and try again.`;
    case "oauth_not_configured":
      return "This sign-in option isn't configured right now. Please use email and password or try again later.";
    case "oauth_account_disabled":
      return "This account has been disabled. Please contact support if you think this is a mistake.";
    case "oauth_failed":
      return `We couldn't sign you in with ${name}. Please try again or use your email and password.`;
    default:
      return "We couldn't complete sign-in. Please try again or use your email and password.";
  }
}
