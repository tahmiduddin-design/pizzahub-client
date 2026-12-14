"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Flame, ShieldCheck, Clock, Sparkles } from "lucide-react";

const CATEGORIES = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const router = useRouter();

  useEffect(() => {
    const baseUrl = (process.env.NEXT_PUBLIC_SERVER_URL || "").replace(/\/+$/, "");
    fetch(`${baseUrl}/menu?featured=true`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setFeatured(data);
      })
      .catch(() => {});
  }, []);

  const handleViewDetails = (id) => {
    const token = localStorage.getItem("ph_token");
    if (!token) {
      router.push("/signin");
    } else {
      router.push(`/menu/${id}`);
    }
  };

  return (
    <div>
      {/* Banner */}
      <section className="bg-gradient-to-r from-[#1F140E] via-[#4A1510] to-[#D92B2B] text-white py-20 px-4">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-4">
              Hot & Fresh Pizza Delivered to Your Door
            </h1>
            <p className="text-orange-100 text-base md:text-lg mb-6">
              Discover handcrafted pizzas, crispy sides, and chilled drinks from trusted local pizza kitchens.
            </p>
            <Link
              href="/menu"
              className="inline-block bg-[#F97316] hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-xl transition"
            >
              Explore Pizza Menu
            </Link>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <img
              src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80"
              alt="Hot Pizza"
              className="w-full h-72 md:h-80 object-cover rounded-2xl shadow-2xl border-4 border-orange-400/30"
            />
          </motion.div>
        </div>
      </section>

      {/* Featured Menu Items */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <h2 className="text-3xl font-bold text-[#1F140E] mb-6">Featured Menu Items</h2>

        {featured.length === 0 ? (
          <p className="text-gray-600">No approved featured pizzas yet. Check Browse Menu!</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-2xl border border-orange-200 overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <img
                    src={item.images?.[0] || "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&q=80"}
                    alt={item.itemName}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs font-semibold text-[#F97316] uppercase">{item.category}</span>
                      {item.isPremiumVendor && (
                        <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
                          Premium
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-[#1F140E]">{item.itemName}</h3>
                    <p className="text-sm text-gray-600">Vendor: {item.vendorName}</p>
                    <p className="text-xs text-gray-500 mt-1">Location: {item.location}</p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 flex items-center justify-between border-t border-orange-100">
                  <span className="text-xl font-extrabold text-[#D92B2B]">${item.price}</span>
                  <button
                    onClick={() => handleViewDetails(item._id)}
                    className="bg-[#D92B2B] hover:bg-red-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Pizza Categories */}
      <section className="bg-white py-14 px-4 border-y border-orange-100">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-[#1F140E] mb-6">Pizza Categories</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat}
                href={`/menu?category=${encodeURIComponent(cat)}`}
                onClick={() => setSelectedCategory(cat)}
                className={`p-4 rounded-xl border text-center font-semibold text-sm transition ${
                  selectedCategory === cat
                    ? "bg-[#D92B2B] text-white border-[#D92B2B]"
                    : "bg-[#FFF8F0] hover:bg-orange-100 border-orange-200 text-[#1F140E]"
                }`}
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Extra Section 1: Why Choose PizzaHub */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <h2 className="text-3xl font-bold text-[#1F140E] mb-6">Why Choose PizzaHub?</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-orange-200">
            <Flame className="w-8 h-8 text-[#D92B2B] mb-3" />
            <h3 className="font-bold text-lg mb-2">Freshly Baked Ingredients</h3>
            <p className="text-sm text-gray-600">Every pizza is prepared fresh with real mozzarella, rich sauce, and quality toppings.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-orange-200">
            <Clock className="w-8 h-8 text-[#F97316] mb-3" />
            <h3 className="font-bold text-lg mb-2">Fast & Scheduled Delivery</h3>
            <p className="text-sm text-gray-600">Pick your preferred delivery date and address with transparent order tracking.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-orange-200">
            <ShieldCheck className="w-8 h-8 text-[#D92B2B] mb-3" />
            <h3 className="font-bold text-lg mb-2">Verified Local Kitchens</h3>
            <p className="text-sm text-gray-600">All menu items are reviewed for quality so you order with complete confidence.</p>
          </div>
        </div>
      </section>

      {/* Extra Section 2: How PizzaHub Works */}
      <section className="bg-white py-14 px-4 border-t border-orange-100">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-[#1F140E] mb-6 flex items-center gap-2">
            <Sparkles className="w-7 h-7 text-[#F97316]" /> How PizzaHub Works
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-[#FFF8F0] border border-orange-200">
              <span className="text-2xl font-black text-[#D92B2B]">01</span>
              <h3 className="font-bold text-lg mt-2 mb-1">Browse & Filter</h3>
              <p className="text-sm text-gray-600">Search pizzas by name, category, location, or price range.</p>
            </div>
            <div className="p-6 rounded-2xl bg-[#FFF8F0] border border-orange-200">
              <span className="text-2xl font-black text-[#D92B2B]">02</span>
              <h3 className="font-bold text-lg mt-2 mb-1">Place Your Order</h3>
              <p className="text-sm text-gray-600">Select delivery date, enter address, and add special instructions.</p>
            </div>
            <div className="p-6 rounded-2xl bg-[#FFF8F0] border border-orange-200">
              <span className="text-2xl font-black text-[#D92B2B]">03</span>
              <h3 className="font-bold text-lg mt-2 mb-1">Track & Enjoy</h3>
              <p className="text-sm text-gray-600">Monitor your order status from Pending to Accepted in your dashboard.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}