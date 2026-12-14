"use client";
import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const CATEGORIES = [
  "all",
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
];

function MenuContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category") || "all";

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCat);
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("");
  const router = useRouter();

  const fetchMenu = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (category && category !== "all") params.append("category", category);
      if (location) params.append("location", location);
      if (sort) params.append("sort", sort);

      const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/menu?${params.toString()}`);
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, [search, category, location, sort]);

  const handleViewDetails = (id) => {
    const token = localStorage.getItem("ph_token");
    if (!token) {
      router.push("/signin");
    } else {
      router.push(`/menu/${id}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold text-[#1F140E] mb-6">Browse Pizza Menu</h1>

      {/* Search, Filter & Sort */}
      <div className="bg-white p-4 rounded-2xl border border-orange-200 grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <input
          type="text"
          placeholder="Search by pizza name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border rounded-lg px-3 py-2 bg-white"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "all" ? "All Categories" : cat}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Filter by area / city..."
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="border rounded-lg px-3 py-2 bg-white"
        >
          <option value="">Sort by Default</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      {loading ? (
        <p className="text-center py-12 font-semibold text-[#D92B2B]">Loading pizzas...</p>
      ) : items.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-orange-200">
          <p className="text-gray-600 font-medium">No pizzas found matching your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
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
                    <span className="text-xs font-semibold text-[#F97316]">{item.category}</span>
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
    </div>
  );
}

export default function BrowseMenuPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center">Loading menu...</p>}>
      <MenuContent />
    </Suspense>
  );
}