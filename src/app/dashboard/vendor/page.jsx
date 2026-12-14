"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import DashboardSidebar from "@/components/DashboardSidebar";

export default function VendorDashboardPage() {
  const [user, setUser] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Add Menu Form State
  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState("Classic Pizzas");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    const token = localStorage.getItem("ph_token");
    if (!token) return router.push("/signin");

    try {
      const meRes = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!meRes.ok) return router.push("/signin");
      const me = await meRes.json();

      if (me.role !== "vendor") {
        router.push(me.role === "admin" ? "/dashboard/admin" : "/dashboard/customer");
        return;
      }

      setUser(me);

      const [menuRes, ordRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/vendor/menu`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/vendor/orders`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      const menuData = await menuRes.json();
      const ordData = await ordRes.json();
      setMenuItems(Array.isArray(menuData) ? menuData : []);
      setOrders(Array.isArray(ordData) ? ordData : []);
    } catch {
      toast.error("Failed to load vendor dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const uploadToImgBB = async (file) => {
    const formData = new FormData();
    formData.append("image", file);
    const res = await fetch(
      `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`,
      { method: "POST", body: formData }
    );
    const data = await res.json();
    if (!data.success) throw new Error("ImgBB upload failed");
    return data.data.url;
  };

  const handleAddMenu = async (e) => {
    e.preventDefault();
    if (!imageFile) return toast.error("Please select an item image");

    setSubmitting(true);
    const token = localStorage.getItem("ph_token");

    try {
      const uploadedUrl = await uploadToImgBB(imageFile);

      const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/vendor/menu`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          itemName,
          category,
          description,
          price,
          location,
          images: [uploadedUrl],
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Could not add item");
        setSubmitting(false);
        return;
      }

      toast.success("Menu item submitted for Admin approval!");
      setItemName("");
      setDescription("");
      setPrice("");
      setLocation("");
      setImageFile(null);
      setActiveTab("my-menu");
      loadData();
    } catch (err) {
      toast.error(err.message || "Failed to add item");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleAvailability = async (item) => {
    const token = localStorage.getItem("ph_token");
    const nextStatus = item.status === "approved" ? "inactive" : "approved";
    const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/vendor/menu/${item._id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      toast.success(`Status updated to ${nextStatus}`);
      loadData();
    }
  };

  const handleDeleteItem = async (id) => {
    const token = localStorage.getItem("ph_token");
    const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/vendor/menu/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      toast.success("Menu item deleted");
      loadData();
    }
  };

  const handleOrderAction = async (orderId, status) => {
    const token = localStorage.getItem("ph_token");
    const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/vendor/orders/${orderId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) return toast.error(data.message || "Action failed");

    toast.success(`Order ${status}`);
    loadData();
  };

  const handleUpgradePremium = async () => {
    const token = localStorage.getItem("ph_token");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/create-checkout-session`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error("Could not start Stripe checkout");
      }
    } catch {
      toast.error("Stripe checkout error");
    }
  };

  if (loading) return <p className="text-center py-14 font-semibold text-[#D92B2B]">Loading vendor dashboard...</p>;
  if (!user) return null;

  const activeItemsCount = menuItems.filter((i) => i.status === "approved").length;
  const pendingOrdersCount = orders.filter((o) => o.status === "pending").length;
  const acceptedOrdersCount = orders.filter((o) => o.status === "accepted").length;

  const chartData = [
    { name: "Menu Items", value: menuItems.length },
    { name: "Active", value: activeItemsCount },
    { name: "Pending Orders", value: pendingOrdersCount },
    { name: "Accepted", value: acceptedOrdersCount },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row gap-6">
      <DashboardSidebar role="vendor" activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="flex-1 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-orange-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-[#1F140E]">
              {user.businessName || user.name}
            </h1>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
          <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-amber-100 text-amber-900">
            Plan: {user.subscriptionPlan}
          </span>
        </div>

        {activeTab === "overview" && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-orange-200">
                <p className="text-xs text-gray-500">Total Items</p>
                <p className="text-2xl font-black mt-1">{menuItems.length}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-orange-200">
                <p className="text-xs text-gray-500">Active Items</p>
                <p className="text-2xl font-black text-green-600 mt-1">{activeItemsCount}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-orange-200">
                <p className="text-xs text-gray-500">Pending Orders</p>
                <p className="text-2xl font-black text-amber-600 mt-1">{pendingOrdersCount}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-orange-200">
                <p className="text-xs text-gray-500">Accepted Orders</p>
                <p className="text-2xl font-black text-[#D92B2B] mt-1">{acceptedOrdersCount}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-orange-200">
                <p className="text-xs text-gray-500">Subscription</p>
                <p className="text-lg font-black uppercase text-[#F97316] mt-1">{user.subscriptionPlan}</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-orange-200">
              <h2 className="font-bold text-lg mb-4">Restaurant Performance</h2>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="value" fill="#F97316" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}

        {activeTab === "add-menu" && (
          <div className="bg-white p-6 rounded-2xl border border-orange-200">
            <h2 className="text-xl font-bold mb-4">Add New Menu Item</h2>
            <form onSubmit={handleAddMenu} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Item Name</label>
                  <input
                    type="text"
                    required
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2"
                    placeholder="BBQ Chicken Supreme"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 bg-white"
                  >
                    <option>Classic Pizzas</option>
                    <option>Vegetarian Pizzas</option>
                    <option>Meat Lovers</option>
                    <option>Specialty / Gourmet Pizzas</option>
                    <option>Sides & Appetizers</option>
                    <option>Beverages & Desserts</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2"
                    placeholder="14.99"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Location (Area / City)</label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2"
                    placeholder="Dhanmondi, Dhaka"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2"
                  placeholder="Describe toppings, crust, and size..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Item Image (ImgBB Upload)</label>
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="w-full border rounded-lg px-3 py-2"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="bg-[#D92B2B] hover:bg-red-700 text-white font-semibold px-6 py-2.5 rounded-xl transition"
              >
                {submitting ? "Uploading & Saving..." : "Submit Menu Item"}
              </button>
            </form>
          </div>
        )}

        {activeTab === "my-menu" && (
          <div className="bg-white p-6 rounded-2xl border border-orange-200">
            <h2 className="text-xl font-bold mb-4">My Menu Items</h2>
            {menuItems.length === 0 ? (
              <p className="text-sm text-gray-500">No items added yet.</p>
            ) : (
              <div className="space-y-4">
                {menuItems.map((item) => (
                  <div
                    key={item._id}
                    className="border border-orange-100 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={item.images?.[0] || "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200&q=80"}
                        alt={item.itemName}
                        className="w-16 h-16 rounded-lg object-cover"
                      />
                      <div>
                        <h3 className="font-bold">{item.itemName}</h3>
                        <p className="text-xs text-gray-500">
                          {item.category} • ${item.price} • {item.location}
                        </p>
                        <span className="inline-block mt-1 text-xs font-bold uppercase px-2.5 py-0.5 rounded bg-orange-100 text-[#1F140E]">
                          {item.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {item.status !== "pending" && item.status !== "rejected" && (
                        <button
                          onClick={() => handleToggleAvailability(item)}
                          className="text-xs bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-lg font-semibold"
                        >
                          {item.status === "approved" ? "Set Inactive" : "Set Active"}
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteItem(item._id)}
                        className="text-xs bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg font-semibold"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "orders" && (
          <div className="bg-white p-6 rounded-2xl border border-orange-200">
            <h2 className="text-xl font-bold mb-4">Customer Orders</h2>
            {orders.length === 0 ? (
              <p className="text-sm text-gray-500">No orders received yet.</p>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order._id}
                    className="border border-orange-100 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <h3 className="font-bold">{order.itemName} (${order.itemPrice})</h3>
                      <p className="text-xs text-gray-600">
                        Customer: {order.customerName} ({order.customerEmail})
                      </p>
                      <p className="text-xs text-gray-600">
                        Delivery: {order.deliveryDate} • Address: {order.deliveryAddress}
                      </p>
                      {order.message && (
                        <p className="text-xs text-gray-500 mt-1">Note: {order.message}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-orange-100">
                        {order.status}
                      </span>
                      {order.status === "pending" && (
                        <>
                          <button
                            onClick={() => handleOrderAction(order._id, "accepted")}
                            className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg font-semibold"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => handleOrderAction(order._id, "rejected")}
                            className="text-xs bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg font-semibold"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "subscription" && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-orange-200">
              <h3 className="text-xl font-bold mb-2">Free Plan</h3>
              <p className="text-2xl font-black text-[#1F140E] mb-4">$0</p>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Max 3 active/pending menu items</li>
                <li>• Basic vendor dashboard</li>
                <li>• Order management</li>
              </ul>
            </div>

            <div className="bg-white p-6 rounded-2xl border-2 border-[#F97316]">
              <h3 className="text-xl font-bold mb-2 text-[#D92B2B]">Premium Plan</h3>
              <p className="text-2xl font-black text-[#1F140E] mb-4">$19.99 / month</p>
              <ul className="text-sm text-gray-600 space-y-2 mb-6">
                <li>• Unlimited menu items</li>
                <li>• Premium vendor badge</li>
                <li>• Featured menu placement</li>
                <li>• All Free features included</li>
              </ul>

              {user.subscriptionPlan === "premium" ? (
                <span className="inline-block bg-green-100 text-green-800 text-xs font-bold px-4 py-2 rounded-lg">
                  Active Premium Subscription
                </span>
              ) : (
                <button
                  onClick={handleUpgradePremium}
                  className="bg-[#D92B2B] hover:bg-red-700 text-white font-bold px-5 py-2.5 rounded-xl transition"
                >
                  Upgrade to Premium
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}