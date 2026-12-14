"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

export default function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState("");
  const [role, setRole] = useState("customer");
  const [businessName, setBusinessName] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const validatePassword = (pass) => {
    if (pass.length < 6) return "Password must be at least 6 characters";
    if (!/[A-Z]/.test(pass)) return "Password needs at least 1 uppercase letter";
    if (!/[a-z]/.test(pass)) return "Password needs at least 1 lowercase letter";
    return null;
  };

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    if (nextRole !== "vendor") {
      setBusinessName("");
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    const passError = validatePassword(password);
    if (passError) return toast.error(passError);

    const trimmedBusinessName = role === "vendor" ? businessName.trim() : "";
    if (role === "vendor" && !trimmedBusinessName) {
      return toast.error("Please enter your restaurant / business name");
    }

    const serverUrl = (process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000").replace(/\/+$/, "");

    setLoading(true);
    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        image: image.trim() || undefined,
      });

      if (error) {
        toast.error(error.message || "Sign up failed");
        return;
      }

      const userRes = await fetch(`${serverUrl}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          image: image.trim() || "",
          role,
          businessName: trimmedBusinessName,
        }),
      });

      if (!userRes.ok) {
        const errData = await userRes.json().catch(() => ({}));
        throw new Error(errData.message || "Account created, but saving profile failed. Try signing in.");
      }

      const jwtRes = await fetch(`${serverUrl}/jwt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      if (!jwtRes.ok) {
        const errData = await jwtRes.json().catch(() => ({}));
        throw new Error(errData.message || "Account created, but token generation failed. Try signing in.");
      }

      const jwtData = await jwtRes.json();
      if (jwtData.token) {
        localStorage.setItem("ph_token", jwtData.token);
      }
      window.dispatchEvent(new Event("authChange"));

      toast.success("Account created successfully!");
      router.push(role === "vendor" ? "/dashboard/vendor" : "/dashboard/customer");
    } catch (err) {
      console.error("Signup error:", err);
      toast.error(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    localStorage.setItem("pending_role", role);
    await authClient.signIn.social({
      provider: "google",
      callbackURL: "/auth-sync",
    });
  };

  return (
    <div className="max-w-md mx-auto my-12 bg-white p-8 rounded-2xl border border-orange-200 shadow-sm">
      <h1 className="text-3xl font-extrabold text-center text-[#D92B2B] mb-2">Join PizzaHub</h1>
      <p className="text-center text-sm text-gray-600 mb-6">Create your account to order or sell pizzas</p>

      <form onSubmit={handleSignUp} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Full Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
            placeholder="Tahmid Uddin"
          />
        </div>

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
            placeholder="Min 6 chars, 1 upper & 1 lower"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Profile Image URL (Optional)</label>
          <input
            type="text"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
            placeholder="https://..."
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Account Role</label>
          <select
            value={role}
            onChange={(e) => handleRoleChange(e.target.value)}
            className="w-full border rounded-lg px-3 py-2 bg-white"
          >
            <option value="customer">Customer</option>
            <option value="vendor">Vendor (Restaurant Owner)</option>
          </select>
        </div>

        {role === "vendor" && (
          <div>
            <label className="block text-sm font-medium mb-1">Restaurant / Business Name</label>
            <input
              type="text"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
              placeholder="Hot Slice Pizza House"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#D92B2B] text-white py-2.5 rounded-lg font-semibold hover:bg-red-700 transition"
        >
          {loading ? "Creating Account..." : "Sign Up"}
        </button>
      </form>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        className="w-full mt-4 border border-orange-300 py-2.5 rounded-lg font-medium hover:bg-orange-50 transition"
      >
        Continue with Google
      </button>

      <p className="text-center text-sm mt-5 text-gray-600">
        Already have an account?{" "}
        <Link href="/signin" className="text-[#D92B2B] font-semibold hover:underline">
          Sign In
        </Link>
      </p>
    </div>
  );
}