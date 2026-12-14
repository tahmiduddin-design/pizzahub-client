"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("ph_token");
    if (!token) {
      router.push("/signin");
      return;
    }

    fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => {
        setUser(data);
        setName(data.name || "");
        setImage(data.image || "");
        setBusinessName(data.businessName || "");
      })
      .catch(() => router.push("/signin"));
  }, [router]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    const token = localStorage.getItem("ph_token");

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/users/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, image, businessName }),
      });

      if (!res.ok) {
        toast.error("Failed to update profile");
        setSaving(false);
        return;
      }

      window.dispatchEvent(new Event("authChange"));
      toast.success("Profile updated!");
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (!user) return <p className="text-center py-14">Loading profile...</p>;

  return (
    <div className="max-w-xl mx-auto my-12 bg-white p-8 rounded-2xl border border-orange-200 shadow-sm">
      <h1 className="text-2xl font-extrabold text-[#1F140E] mb-1">Profile Settings</h1>
      <p className="text-xs text-gray-500 mb-6 uppercase font-semibold">
        Role: {user.role} {user.role === "vendor" && `• Plan: ${user.subscriptionPlan}`}
      </p>

      <form onSubmit={handleUpdate} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Full Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Email (Read-only)</label>
          <input
            type="email"
            disabled
            value={user.email}
            className="w-full border rounded-lg px-3 py-2 bg-gray-100 text-gray-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Profile Image URL</label>
          <input
            type="text"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        {user.role === "vendor" && (
          <div>
            <label className="block text-sm font-medium mb-1">Restaurant / Business Name</label>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full border rounded-lg px-3 py-2"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-[#D92B2B] hover:bg-red-700 text-white font-semibold py-2.5 rounded-xl transition"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}