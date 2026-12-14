"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import toast from "react-hot-toast";

const serverBase = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/+$/, "");

export default function ItemDetailsPage() {
  const { id } = useParams();
  const router = useRouter();

  const [item, setItem] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);

  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("ph_token");
    if (!token) {
      router.push("/signin");
      return;
    }

    if (!serverBase) {
      setErrorMsg("Server URL missing");
      setLoading(false);
      return;
    }

    const loadData = async () => {
      setLoading(true);
      try {
        const [meRes, itemRes] = await Promise.all([
          fetch(`${serverBase}/users/me`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${serverBase}/menu/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (meRes.status === 401 || itemRes.status === 401) {
          localStorage.removeItem("ph_token");
          router.push("/signin");
          return;
        }

        const meData = await meRes.json();
        setUser(meData);

        if (!itemRes.ok) {
          const errData = await itemRes.json();
          setErrorMsg(errData.message || "Item not found");
          setLoading(false);
          return;
        }

        const itemData = await itemRes.json();
        setItem(itemData);
      } catch {
        setErrorMsg("Failed to load item details");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, router]);

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("ph_token");
    if (!token) return router.push("/signin");

    setSubmitting(true);
    try {
      const res = await fetch(`${serverBase}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          itemId: item._id,
          deliveryDate,
          deliveryAddress,
          message,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.message || "Could not place order");
        setSubmitting(false);
        return;
      }

      toast.success("Order placed successfully!");
      setDeliveryDate("");
      setDeliveryAddress("");
      setMessage("");
      router.push("/dashboard/my-orders"); // তোমার কাস্টমার অর্ডার পেজের পাথ অনুযায়ী রাখো
    } catch {
      toast.error("Error placing order");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="text-center py-16 font-semibold text-[#D92B2B]">Loading item details...</p>;
  }

  if (errorMsg || !item) {
    return (
      <div className="max-w-xl mx-auto my-16 bg-white p-8 rounded-2xl border border-red-200 text-center">
        <h2 className="text-xl font-bold text-red-600 mb-2">Oops!</h2>
        <p className="text-gray-700">{errorMsg || "Invalid pizza item."}</p>
      </div>
    );
  }

  const images = item.images?.length
    ? item.images
    : ["https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80"];

  const isOwnItem = user && item.vendorId === user._id;
  const isAdmin = user && user.role === "admin";
  const isAvailable = item.status === "approved";

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-2 gap-10">
      <div>
        <img
          src={images[selectedImage] || images[0]}
          alt={item.itemName}
          className="w-full h-80 object-cover rounded-2xl border border-orange-200 shadow-sm"
        />

        {images.length > 1 && (
          <div className="flex gap-3 mt-3">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImage(idx)}
                className={`w-20 h-16 rounded-lg overflow-hidden border-2 ${
                  selectedImage === idx ? "border-[#D92B2B]" : "border-transparent"
                }`}
              >
                <img src={img} alt="thumb" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="mt-6 bg-white p-6 rounded-2xl border border-orange-200">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold uppercase text-[#F97316]">{item.category}</span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-orange-100 text-[#1F140E] font-semibold">
              Status: {item.status}
            </span>
          </div>

          <h1 className="text-3xl font-extrabold text-[#1F140E] mb-2">{item.itemName}</h1>
          <p className="text-2xl font-black text-[#D92B2B] mb-4">${item.price}</p>
          <p className="text-gray-700 text-sm leading-relaxed mb-4">{item.description}</p>

          <div className="border-t pt-4 text-sm text-gray-600 space-y-1">
            <p>
              <strong>Restaurant / Vendor:</strong> {item.vendorName}{" "}
              {item.isPremiumVendor && (
                <span className="ml-2 text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
                  Premium
                </span>
              )}
            </p>
            <p><strong>Location:</strong> {item.location}</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-orange-200 h-fit shadow-sm">
        <h2 className="text-2xl font-bold text-[#1F140E] mb-4">Place Your Order</h2>

        {!isAvailable ? (
          <p className="text-red-600 font-medium">This item is currently not available for ordering.</p>
        ) : isAdmin ? (
          <p className="text-amber-700 font-medium">Admins cannot place customer orders.</p>
        ) : isOwnItem ? (
          <p className="text-amber-700 font-medium">You cannot order your own restaurant item.</p>
        ) : user?.role !== "customer" ? (
          <p className="text-amber-700 font-medium">Switch to or sign in with a Customer account to order.</p>
        ) : (
          <form onSubmit={handleOrderSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Delivery Date</label>
              <input
                type="date"
                required
                value={deliveryDate}
                onChange={(e) => setDeliveryDate(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Delivery Address</label>
              <textarea
                required
                rows={3}
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="House, Road, Area, City"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Special Instructions (Optional)</label>
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="Extra chili flakes, call on arrival..."
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#D92B2B] hover:bg-red-700 text-white font-bold py-3 rounded-xl transition"
            >
              {submitting ? "Submitting Order..." : `Confirm Order ($${item.price})`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}