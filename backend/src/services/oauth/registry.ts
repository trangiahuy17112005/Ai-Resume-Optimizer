import githubProvider from "./providers/github";
import googleProvider from "./providers/google";
import type { OAuthProvider, OAuthProviderKey } from "./providerContract";

const providers = new Map<OAuthProviderKey, OAuthProvider>([
  ["google", googleProvider],
  ["github", githubProvider],
]);

export function getProvider(key: OAuthProviderKey): OAuthProvider {
  const provider = providers.get(key);

  if (!provider) {
    throw new Error(`Unknown OAuth provider: ${key}`);
  }

  return provider;
}
