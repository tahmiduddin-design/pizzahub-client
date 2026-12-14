"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function AdminDashboardPage() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [searchUser, setSearchUser] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [menuSearch, setMenuSearch] = useState("");
  const [menuStatusFilter, setMenuStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const router = useRouter();

  const loadAdminData = async () => {
    const token = localStorage.getItem("ph_token");
    if (!token) return router.push("/signin");

    try {
      const meRes = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!meRes.ok) return router.push("/signin");
      const me = await meRes.json();

      if (me.role !== "admin") {
        router.push(me.role === "vendor" ? "/dashboard/vendor" : "/dashboard/customer");
        return;
      }

      setUser(me);

      const [statsRes, usersRes, menuRes, txRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/admin/stats`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/admin/users`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/admin/menu`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/admin/transactions`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      setStats(await statsRes.json());
      const uData = await usersRes.json();
      const mData = await menuRes.json();
      const tData = await txRes.json();

      setUsers(Array.isArray(uData) ? uData : []);
      setMenuItems(Array.isArray(mData) ? mData : []);
      setTransactions(Array.isArray(tData) ? tData : []);
    } catch {
      toast.error("Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleToggleBlock = async (targetUser) => {
    const token = localStorage.getItem("ph_token");
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SERVER_URL}/admin/users/${targetUser._id}/block`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isBlocked: !targetUser.isBlocked }),
      }
    );
    if (res.ok) {
      toast.success(targetUser.isBlocked ? "User unblocked" : "User blocked");
      loadAdminData();
    }
  };

  const handleMenuStatus = async (itemId, status) => {
    const token = localStorage.getItem("ph_token");
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SERVER_URL}/admin/menu/${itemId}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      }
    );
    if (res.ok) {
      toast.success(`Menu item marked as ${status}`);
      loadAdminData();
    }
  };

  const handleDeleteMenu = async (itemId) => {
    const token = localStorage.getItem("ph_token");
    const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/admin/menu/${itemId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      toast.success("Menu item deleted");
      loadAdminData();
    }
  };

  if (loading) return <p className="text-center py-14 font-semibold text-[#D92B2B]">Loading admin dashboard...</p>;
  if (!user) return null;

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name?.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchUser.toLowerCase());
    const matchesRole = roleFilter === "all" || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const filteredMenu = menuItems.filter((m) => {
    const matchesSearch = m.itemName?.toLowerCase().includes(menuSearch.toLowerCase());
    const matchesStatus = menuStatusFilter === "all" || m.status === menuStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const chartData = [
    { name: "Users", count: stats?.totalUsers || 0 },
    { name: "Vendors", count: stats?.totalVendors || 0 },
    { name: "Customers", count: stats?.totalCustomers || 0 },
    { name: "Menu Items", count: stats?.totalMenuItems || 0 },
    { name: "Pending", count: stats?.pendingMenuItems || 0 },
    { name: "Transactions", count: stats?.totalTransactions || 0 },
  ];

  const adminTabs = [
    { id: "overview", label: "Overview" },
    { id: "users", label: "Manage Users" },
    { id: "menu", label: "Manage Menu Items" },
    { id: "transactions", label: "Transactions" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row gap-6">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border border-orange-200 rounded-2xl p-4 h-fit shadow-sm">
        <p className="text-xs font-extrabold uppercase text-[#F97316] px-3 mb-3">Admin Dashboard</p>
        <div className="space-y-1">
          {adminTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
                activeTab === tab.id
                  ? "bg-[#D92B2B] text-white"
                  : "text-[#1F140E] hover:bg-orange-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </aside>

      {/* Main Area */}
      <div className="flex-1 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-orange-200 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-[#1F140E]">Admin Control Panel</h1>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
          <span className="text-xs font-bold uppercase bg-red-100 text-[#D92B2B] px-3 py-1 rounded-full">
            Admin
          </span>
        </div>

        {activeTab === "overview" && stats && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-orange-200">
                <p className="text-xs text-gray-500">Total Users</p>
                <p className="text-2xl font-black mt-1">{stats.totalUsers}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-orange-200">
                <p className="text-xs text-gray-500">Total Vendors</p>
                <p className="text-2xl font-black text-[#F97316] mt-1">{stats.totalVendors}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-orange-200">
                <p className="text-xs text-gray-500">Total Customers</p>
                <p className="text-2xl font-black text-blue-600 mt-1">{stats.totalCustomers}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-orange-200">
                <p className="text-xs text-gray-500">Total Menu Items</p>
                <p className="text-2xl font-black mt-1">{stats.totalMenuItems}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-orange-200">
                <p className="text-xs text-gray-500">Pending Menu Items</p>
                <p className="text-2xl font-black text-amber-600 mt-1">{stats.pendingMenuItems}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-orange-200">
                <p className="text-xs text-gray-500">Total Transactions</p>
                <p className="text-2xl font-black text-green-600 mt-1">{stats.totalTransactions}</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-orange-200">
              <h2 className="font-bold text-lg mb-4">Platform Analytics</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#D92B2B" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}

        {activeTab === "users" && (
          <div className="bg-white p-6 rounded-2xl border border-orange-200 space-y-4">
            <h2 className="text-xl font-bold">Manage Users</h2>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchUser}
                onChange={(e) => setSearchUser(e.target.value)}
                className="border rounded-lg px-3 py-2 flex-1"
              />
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="border rounded-lg px-3 py-2 bg-white"
              >
                <option value="all">All Roles</option>
                <option value="customer">Customer</option>
                <option value="vendor">Vendor</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="space-y-3">
              {filteredUsers.map((u) => (
                <div
                  key={u._id}
                  className="border border-orange-100 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold">{u.name}</p>
                    <p className="text-xs text-gray-500">
                      {u.email} • Role: <span className="uppercase font-semibold">{u.role}</span>
                      {u.role === "vendor" && ` • Plan: ${u.subscriptionPlan || "free"}`}
                    </p>
                  </div>

                  {u.role !== "admin" && (
                    <button
                      onClick={() => handleToggleBlock(u)}
                      className={`text-xs px-3 py-1.5 rounded-lg font-semibold text-white ${
                        u.isBlocked ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"
                      }`}
                    >
                      {u.isBlocked ? "Unblock" : "Block"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "menu" && (
          <div className="bg-white p-6 rounded-2xl border border-orange-200 space-y-4">
            <h2 className="text-xl font-bold">Manage Menu Items</h2>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Search menu item..."
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
                className="border rounded-lg px-3 py-2 flex-1"
              />
              <select
                value={menuStatusFilter}
                onChange={(e) => setMenuStatusFilter(e.target.value)}
                className="border rounded-lg px-3 py-2 bg-white"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="space-y-3">
              {filteredMenu.map((item) => (
                <div
                  key={item._id}
                  className="border border-orange-100 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div>
                    <p className="font-bold">
                      {item.itemName} <span className="text-[#D92B2B]">(${item.price})</span>
                    </p>
                    <p className="text-xs text-gray-500">
                      Vendor: {item.vendorName} • Category: {item.category} • Status:{" "}
                      <strong className="uppercase">{item.status}</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handleMenuStatus(item._id, "approved")}
                      className="text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg font-semibold"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => handleMenuStatus(item._id, "rejected")}
                      className="text-xs bg-amber-600 text-white px-3 py-1.5 rounded-lg font-semibold"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => handleDeleteMenu(item._id)}
                      className="text-xs bg-red-600 text-white px-3 py-1.5 rounded-lg font-semibold"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "transactions" && (
          <div className="bg-white p-6 rounded-2xl border border-orange-200 space-y-4">
            <h2 className="text-xl font-bold">Vendor Subscription Transactions</h2>
            {transactions.length === 0 ? (
              <p className="text-sm text-gray-500">No transactions recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {transactions.map((tx) => (
                  <div
                    key={tx._id}
                    className="border border-orange-100 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold">{tx.vendorName} ({tx.vendorEmail})</p>
                      <p className="text-xs text-gray-500">
                        Plan: <strong className="uppercase">{tx.plan}</strong> • Amount: $
                        {tx.amount} {tx.currency?.toUpperCase()} • Status:{" "}
                        <strong className="text-green-700 uppercase">{tx.status}</strong>
                      </p>
                    </div>
                    <span className="text-xs text-gray-400">
                      {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : ""}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}