import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { catalogApi } from "../../api/endpoints";
import ProductCard from "../shared/ProductCard";

// Shown only when the shop has no products yet (or the API is not reachable)
const fallbackProducts = [
  {
    _id: "1",
    slug: "fresh-cow-milk-500ml",
    name: "Fresh Cow Milk (500ml)",
    isSubscribable: true,
    images: [
      {
        url: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80",
      },
    ],
    variants: [{ label: "500 ml Bottle", price: 50, stock: 25 }],
  },
  {
    _id: "2",
    slug: "pure-farm-cow-milk-1l",
    name: "Pure Farm Cow Milk (1L)",
    isSubscribable: true,
    images: [
      {
        url: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80",
      },
    ],
    variants: [
      { label: "1 Litre Bottle", price: 95, compareAtPrice: 105, stock: 30 },
    ],
  },
  {
    _id: "3",
    slug: "morning-raw-cow-milk-2l",
    name: "Morning Raw Cow Milk (2L)",
    isSubscribable: true,
    images: [
      {
        url: "https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=600&q=80",
      },
    ],
    variants: [{ label: "2 Litre Jar", price: 185, stock: 18 }],
  },
  {
    _id: "4",
    slug: "family-value-cow-milk-5l",
    name: "Family Value Cow Milk (5L)",
    isSubscribable: true,
    images: [
      {
        url: "https://images.unsplash.com/photo-1600788907416-456578634209?auto=format&fit=crop&w=600&q=80",
      },
    ],
    variants: [
      { label: "5 Litre Can", price: 450, compareAtPrice: 480, stock: 12 },
    ],
  },
];

// Featured products first. If none are marked as featured, show the newest ones.
const fetchPopular = async () => {
  const featured = await catalogApi.products({ featured: true, limit: 8 });
  if (featured.products.length > 0) return featured.products;
  const latest = await catalogApi.products({ limit: 8, sort: "newest" });
  return latest.products;
};

const PopularProducts = () => {
  const [activeTab, setActiveTab] = useState("All Products");

  const { data, isPending } = useQuery({
    queryKey: ["popular-products"],
    queryFn: fetchPopular,
  });

  // Real products when there are any, otherwise dummy products
  const displayProducts = data && data.length > 0 ? data : fallbackProducts;

  // Tabs appear only when the shop sells both subscription and normal products
  const hasTabs =
    displayProducts.some((p) => p.isSubscribable) &&
    displayProducts.some((p) => !p.isSubscribable);
  const tabs = hasTabs ? ["All Products", "Subscription"] : [];

  const filteredProducts = useMemo(() => {
    const list =
      activeTab === "Subscription" && hasTabs
        ? displayProducts.filter((p) => p.isSubscribable)
        : displayProducts;

    // এক সারিতে ৩টি বড় কার্ড দেখানোর জন্য সর্বোচ্চ ৩টি (অথবা ২ সারিতে ৬টি চাইলে slice(0, 6)) প্রোডাক্ট নেওয়া হয়েছে
    return list.slice(0, 3);
  }, [activeTab, displayProducts, hasTabs]);

  return (
    <section className="w-full py-20 sm:py-28 bg-white">
      <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-10">
        {/* ================= SECTION HEADER ================= */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="text-center max-w-2xl mx-auto"
        >
          <h2 className="mt-2 text-3xl sm:text-4xl lg:text-[44px] outfit-bold text-[#1F2A8C] leading-tight tracking-tight">
            Our Popular Dairy Products
          </h2>

          <p className="mt-3.5 text-sm sm:text-[15px] text-slate-500 dm-medium leading-relaxed">
            100% pure, unprocessed cow milk collected fresh every morning from
            our pasture-raised farm cattle and delivered straight to your home.
          </p>
        </motion.div>

        {/* ================= FILTER TABS ================= */}
        {tabs.length > 1 && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-6">
            {tabs.map((cat) => {
              const isActive = activeTab === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveTab(cat)}
                  className={`px-7 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                    isActive
                      ? "border border-[#48AD3E] text-[#48AD3E] bg-[#48AD3E]/5 shadow-2xs"
                      : "border border-transparent text-[#1F2A8C] hover:text-[#48AD3E]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {/* ================= 3-COLUMN LARGE PRODUCT CARDS GRID ================= */}
        <motion.div
          layout
          className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10"
        >
          {isPending &&
            [0, 1, 2].map((i) => (
              <div
                key={`skeleton-${i}`}
                className="aspect-square w-full animate-pulse rounded-3xl bg-emerald-50"
              />
            ))}

          <AnimatePresence mode="popLayout">
            {!isPending &&
              filteredProducts.map((product) => (
                <motion.div
                  layout
                  key={product._id || product.id || product.slug}
                  initial={{ opacity: 0, scale: 0.94, y: 18 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full"
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
          </AnimatePresence>
        </motion.div>

        {/* ================= BOTTOM CENTER CTA BUTTON ================= */}
        <div className="mt-14 flex justify-center">
          <motion.div
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 18 }}
          >
            <Link
              to="/products"
              className="group relative inline-flex items-center justify-center gap-2 overflow-hidden min-w-45 px-8 py-4 rounded-full bg-[#1F2A8C] text-white text-sm font-bold shadow-md shadow-[#1F2A8C]/20 transition-colors duration-300"
            >
              <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-64 h-64 rounded-full bg-[#48AD3E] scale-0 group-hover:scale-125 transition-transform duration-500 ease-out pointer-events-none" />

              <span className="relative z-10">Read more</span>
              <svg
                className="relative z-10 w-4 h-4 transition-transform duration-300 group-hover:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default PopularProducts;