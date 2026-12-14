import { createAuthClient } from "better-auth/react";

const FALLBACK_URL = "https://pizzahub-client-blush.vercel.app";

function getSafeBaseURL() {
  const candidate =
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    FALLBACK_URL;

  try {
    const parsed = new URL(candidate.trim());
    return parsed.origin;
  } catch {
    return FALLBACK_URL;
  }
}

export const authClient = createAuthClient({
  baseURL: getSafeBaseURL(),
});