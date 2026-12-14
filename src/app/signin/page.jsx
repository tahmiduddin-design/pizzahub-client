"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignIn = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({ email, password });
      if (error) {
        toast.error(error.message || "Invalid email or password");
        setLoading(false);
        return;
      }

      const jwtRes = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/jwt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const jwtData = await jwtRes.json();

      if (!jwtRes.ok) {
        toast.error(jwtData.message || "Login failed");
        setLoading(false);
        return;
      }

      if (jwtData.user?.isBlocked) {
        toast.error("Your account is blocked by Admin.");
        setLoading(false);
        return;
      }

      localStorage.setItem("ph_token", jwtData.token);
      window.dispatchEvent(new Event("authChange"));
      toast.success("Welcome back!");

      const role = jwtData.user?.role;
      if (role === "admin") router.push("/dashboard/admin");
      else if (role === "vendor") router.push("/dashboard/vendor");
      else router.push("/dashboard/customer");
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    await authClient.signIn.social({
      provider: "google",
      callbackURL: "/auth-sync",
    });
  };

  return (
    <div className="max-w-md mx-auto my-12 bg-white p-8 rounded-2xl border border-orange-200 shadow-sm">
      <h1 className="text-3xl font-extrabold text-center text-[#D92B2B] mb-2">Sign In</h1>
      <p className="text-center text-sm text-gray-600 mb-6">Access your PizzaHub account</p>

      <form onSubmit={handleSignIn} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#D92B2B] text-white py-2.5 rounded-lg font-semibold hover:bg-red-700 transition"
        >
          {loading ? "Signing In..." : "Sign In"}
        </button>
      </form>

      <button
        onClick={handleGoogleLogin}
        className="w-full mt-4 border border-orange-300 py-2.5 rounded-lg font-medium hover:bg-orange-50 transition"
      >
        Continue with Google
      </button>

      <p className="text-center text-sm mt-5 text-gray-600">
        New to PizzaHub?{" "}
        <Link href="/signup" className="text-[#D92B2B] font-semibold hover:underline">
          Sign Up
        </Link>
      </p>
    </div>
  );
}