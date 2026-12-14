import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import clientPromise from "@/lib/mongodb";

const FALLBACK_URL = "https://pizzahub-client-blush.vercel.app";

function getSafeAuthURL() {
  const raw =
    process.env.BETTER_AUTH_URL ||
    FALLBACK_URL;

  try {
    return new URL(raw.trim()).origin;
  } catch {
    return FALLBACK_URL;
  }
}

async function getDb() {
  const client = await clientPromise;
  return client.db();
}

export const auth = betterAuth({
  database: mongodbAdapter(await getDb()),

  baseURL: getSafeAuthURL(),

  secret: process.env.BETTER_AUTH_SECRET,

  emailAndPassword: {
    enabled: true,
  },

  trustedOrigins: [
  "http://localhost:3000",
  "https://pizzahub-client-blush.vercel.app",
  "https://pizzahub-client-git-main-hello-game.vercel.app",
],
});