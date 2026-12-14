import { createAuthClient } from "better-auth/react";

const FALLBACK_ORIGIN = "https://pizzahub-client-blush.vercel.app";

function getBaseURL() {
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}/api/auth`;
  }

  const raw =
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_SERVER_URL ||
    FALLBACK_ORIGIN;

  try {
    const cleanOrigin = new URL(raw.trim()).origin;
    return `${cleanOrigin}/api/auth`;
  } catch {
    return `${FALLBACK_ORIGIN}/api/auth`;
  }
}

export const authClient = createAuthClient({
  baseURL: getBaseURL(),
});