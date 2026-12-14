import { createAuthClient } from "better-auth/react";

const rawClientUrl =
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_SERVER_URL ||
  "";

const clientBaseURL = rawClientUrl.startsWith("http")
  ? rawClientUrl.replace(/\/+$/, "")
  : "https://pizzahub-client-blush.vercel.app";

export const authClient = createAuthClient({
  baseURL: clientBaseURL,
});