import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import clientPromise from "@/lib/mongodb"; // তোমার mongodb ফাইলের path অনুযায়ী

const db = (await clientPromise).db();
const rawAuthUrl = process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "";
const authBaseURL = rawAuthUrl.startsWith("http")
  ? rawAuthUrl.replace(/\/+$/, "")
  : "https://pizzahub-client-blush.vercel.app";

export const auth = betterAuth({
  database: mongodbAdapter(db),
  baseURL: authBaseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  emailAndPassword: { enabled: true },
  trustedOrigins: [
    "http://localhost:3000",
    "https://pizzahub-client-blush.vercel.app",
  ],
});