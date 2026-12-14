import { createAuthClient } from "better-auth/react";

const rawUrl =
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_SERVER_URL ||
  "";

const validBaseURL = rawUrl.startsWith("http")
  ? rawUrl.replace(/\/+$/, "")
  : "https://pizzahub-client-blush.vercel.app";

export const authClient = createAuthClient({
  baseURL: validBaseURL,
});