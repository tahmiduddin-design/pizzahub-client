"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Pizza, PlusCircle, ClipboardList, Crown, User } from "lucide-react";

export default function DashboardSidebar({ role, activeTab, setActiveTab }) {
  const pathname = usePathname();

  const customerMenus = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "orders", label: "My Orders", icon: ClipboardList },
  ];

  const vendorMenus = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "my-menu", label: "My Menu Items", icon: Pizza },
    { id: "add-menu", label: "Add Menu Item", icon: PlusCircle },
    { id: "orders", label: "Customer Orders", icon: ClipboardList },
    { id: "subscription", label: "Subscription", icon: Crown },
  ];

  const menus = role === "vendor" ? vendorMenus : customerMenus;

  return (
    <aside className="w-full md:w-64 bg-white border border-orange-200 rounded-2xl p-4 h-fit shadow-sm">
      <p className="text-xs font-extrabold uppercase text-[#F97316] px-3 mb-3">
        {role} Dashboard
      </p>

      <div className="space-y-1">
        {menus.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition text-left ${
                active
                  ? "bg-[#D92B2B] text-white"
                  : "text-[#1F140E] hover:bg-orange-50"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}

        <Link
          href="/profile"
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
            pathname === "/profile"
              ? "bg-[#D92B2B] text-white"
              : "text-[#1F140E] hover:bg-orange-50"
          }`}
        >
          <User className="w-4 h-4" />
          <span>Profile Settings</span>
        </Link>
      </div>
    </aside>
  );
}