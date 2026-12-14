"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import DashboardSidebar from "@/components/DashboardSidebar";

export default function CustomerDashboardPage() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const loadData = async () => {
    const token = localStorage.getItem("ph_token");
    if (!token) return router.push("/signin");

    try {
      const meRes = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!meRes.ok) return router.push("/signin");
      const me = await meRes.json();

      if (me.role !== "customer") {
        router.push(me.role === "vendor" ? "/dashboard/vendor" : "/dashboard/admin");
        return;
      }

      setUser(me);

      const ordRes = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/customer/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const ordData = await ordRes.json();
      setOrders(Array.isArray(ordData) ? ordData : []);
    } catch {
      toast.error("Failed to load customer dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCancelOrder = async (orderId) => {
    const token = localStorage.getItem("ph_token");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/customer/orders/${orderId}/cancel`, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) return toast.error(data.message || "Cannot cancel order");

      toast.success("Order cancelled");
      loadData();
    } catch {
      toast.error("Error cancelling order");
    }
  };

  if (loading) return <p className="text-center py-14 font-semibold text-[#D92B2B]">Loading dashboard...</p>;
  if (!user) return null;

  const pendingCount = orders.filter((o) => o.status === "pending").length;
  const acceptedCount = orders.filter((o) => o.status === "accepted").length;
  const rejectedCount = orders.filter((o) => o.status === "rejected").length;

  const chartData = [
    { name: "Pending", count: pendingCount },
    { name: "Accepted", count: acceptedCount },
    { name: "Rejected", count: rejectedCount },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row gap-6">
      <DashboardSidebar role="customer" activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="flex-1 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-orange-200 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-[#1F140E]">Welcome, {user.name}</h1>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
          <span className="text-xs font-bold bg-orange-100 text-[#D92B2B] px-3 py-1 rounded-full uppercase">
            Customer
          </span>
        </div>

        {activeTab === "overview" && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-orange-200">
                <p className="text-xs text-gray-500">Total Orders</p>
                <p className="text-2xl font-black text-[#1F140E] mt-1">{orders.length}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-orange-200">
                <p className="text-xs text-gray-500">Pending</p>
                <p className="text-2xl font-black text-amber-600 mt-1">{pendingCount}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-orange-200">
                <p className="text-xs text-gray-500">Accepted</p>
                <p className="text-2xl font-black text-green-600 mt-1">{acceptedCount}</p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-orange-200">
                <p className="text-xs text-gray-500">Rejected</p>
                <p className="text-2xl font-black text-red-600 mt-1">{rejectedCount}</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-orange-200">
              <h2 className="font-bold text-lg mb-4">Order Status Overview</h2>
              <div className="h-60">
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

        {activeTab === "orders" && (
          <div className="bg-white p-6 rounded-2xl border border-orange-200">
            <h2 className="text-xl font-bold mb-4">My Orders</h2>
            {orders.length === 0 ? (
              <p className="text-gray-500 text-sm">You have not placed any orders yet.</p>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order._id}
                    className="border border-orange-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={order.itemImage || "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200&q=80"}
                        alt={order.itemName}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div>
                        <h3 className="font-bold text-[#1F140E]">{order.itemName}</h3>
                        <p className="text-xs text-gray-600">Vendor: {order.vendorName}</p>
                        <p className="text-xs text-gray-600">
                          Delivery: {order.deliveryDate} • Address: {order.deliveryAddress}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-orange-100 text-[#1F140E]">
                        {order.status}
                      </span>
                      {order.status === "pending" && (
                        <button
                          onClick={() => handleCancelOrder(order._id)}
                          className="text-xs bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg font-semibold"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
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