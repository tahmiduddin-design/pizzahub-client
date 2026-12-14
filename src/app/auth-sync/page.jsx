"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";

export default function AuthSyncPage() {
  const router = useRouter();

  useEffect(() => {
    const sync = async () => {
      const { data } = await authClient.getSession();
      if (!data?.user) {
        router.push("/signin");
        return;
      }

      const pendingRole = localStorage.getItem("pending_role") || "customer";
      await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.user.name,
          email: data.user.email,
          image: data.user.image || "",
          role: pendingRole,
        }),
      });
      localStorage.removeItem("pending_role");

      const jwtRes = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/jwt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.user.email }),
      });
      const jwtData = await jwtRes.json();

      if (jwtData.user?.isBlocked) {
        toast.error("Your account is blocked.");
        router.push("/signin");
        return;
      }

      localStorage.setItem("ph_token", jwtData.token);
      window.dispatchEvent(new Event("authChange"));

      const role = jwtData.user?.role;
      if (role === "admin") router.push("/dashboard/admin");
      else if (role === "vendor") router.push("/dashboard/vendor");
      else router.push("/dashboard/customer");
    };
    sync();
  }, [router]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <p className="text-lg font-semibold text-[#D92B2B]">Signing you in...</p>
    </div>
  );
}