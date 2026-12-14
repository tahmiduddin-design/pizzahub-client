"use client";

import { createAuthClient } from "better-auth/react";

function getBaseURL() {
  if (typeof window !== "undefined" && window.location?.origin) {
    return `${window.location.origin}/api/auth`;
  }

  const raw =
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000";

  try {
    const cleanOrigin = new URL(raw.trim()).origin;
    return `${cleanOrigin}/api/auth`;
  } catch {
    return "http://localhost:3000/api/auth";
  }
}

export const authClient = createAuthClient({
  baseURL: getBaseURL(),
});