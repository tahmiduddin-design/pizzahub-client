"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Pizza, LogOut, LayoutDashboard, User } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const router = useRouter();

  const loadUser = async () => {
    const token = localStorage.getItem("ph_token");
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
  };

  useEffect(() => {
    loadUser();
    window.addEventListener("authChange", loadUser);
    return () => window.removeEventListener("authChange", loadUser);
  }, []);

  const getDashboardLink = () => {
    if (!user) return "/signin";
    if (user.role === "admin") return "/dashboard/admin";
    if (user.role === "vendor") return "/dashboard/vendor";
    return "/dashboard/customer";
  };

  const handleLogout = async () => {
    await authClient.signOut();
    localStorage.removeItem("ph_token");
    setUser(null);
    setDropdownOpen(false);
    window.dispatchEvent(new Event("authChange"));
    router.push("/signin");
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-orange-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-2xl font-extrabold text-[#D92B2B]">
          <Pizza className="w-7 h-7 text-[#F97316]" />
          <span>PizzaHub</span>
        </Link>

        <nav className="flex items-center gap-6 font-medium">
          <Link href="/" className="hover:text-[#D92B2B] transition">Home</Link>
          <Link href="/menu" className="hover:text-[#D92B2B] transition">Browse Menu</Link>

          {user && (
            <Link href={getDashboardLink()} className="hover:text-[#D92B2B] transition">
              Dashboard
            </Link>
          )}

          {!user ? (
            <div className="flex items-center gap-3">
              <Link
                href="/signin"
                className="px-4 py-2 rounded-lg border border-[#D92B2B] text-[#D92B2B] hover:bg-red-50 transition"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="px-4 py-2 rounded-lg bg-[#D92B2B] text-white hover:bg-red-700 transition"
              >
                Sign Up
              </Link>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 bg-[#FFF8F0] border border-orange-300 px-3 py-1.5 rounded-full"
              >
                <img
                  src={user.image || "https://placehold.co/32x32/F97316/FFFFFF?text=U"}
                  alt={user.name}
                  className="w-7 h-7 rounded-full object-cover"
                />
                <span className="text-sm font-semibold">{user.name}</span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white border border-orange-200 rounded-xl shadow-lg py-2 z-50">
                  <Link
                    href={getDashboardLink()}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-orange-50"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#F97316]" /> Dashboard
                  </Link>
                  <Link
                    href="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-orange-50"
                  >
                    <User className="w-4 h-4 text-[#F97316]" /> Profile Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 text-left"
                  >
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}