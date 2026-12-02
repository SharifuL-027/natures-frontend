import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Check } from "lucide-react";
import { Link } from "react-router-dom";

const categories = ["All Milk", "Daily Packs", "Family Packs"];

const cowMilkProducts = [
  {
    id: 1,
    name: "Fresh Cow Milk (500ml)",
    category: "Daily Packs",
    price: "৳50",
    unit: "500 ml Bottle",
    image:
      "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 2,
    name: "Pure Farm Cow Milk (1L)",
    category: "Daily Packs",
    price: "৳95",
    unit: "1 Litre Bottle",
    image:
      "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 3,
    name: "Morning Raw Cow Milk (2L)",
    category: "Family Packs",
    price: "৳185",
    unit: "2 Litre Jar",
    image:
      "https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: 4,
    name: "Family Value Cow Milk (5L)",
    category: "Family Packs",
    price: "৳450",
    unit: "5 Litre Can",
    image:
      "https://images.unsplash.com/photo-1600788907416-456578634209?auto=format&fit=crop&w=600&q=80",
  },
];

const PopularProducts = ({ onAddToCart }) => {
  const [activeTab, setActiveTab] = useState("All Milk");
  const [addedId, setAddedId] = useState(null);

  const filteredProducts =
    activeTab === "All Milk"
      ? cowMilkProducts
      : cowMilkProducts.filter((item) => item.category === activeTab);

  const handleAdd = (product) => {
    setAddedId(product.id);
    if (onAddToCart) {
      onAddToCart(product);
    }
    setTimeout(() => {
      setAddedId(null);
    }, 1200);
  };

  return (
    <section className="w-full py-20 sm:py-28 bg-white">
      {/* Navbar-এর মতোই max-w-[1440px] দেওয়া হয়েছে যাতে কার্ডগুলো বড় হয় */}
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

        {/* ================= CATEGORY FILTER TABS ================= */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-6">
          {categories.map((cat) => {
            const isActive = activeTab === cat;
            return (
              <button
                key={cat}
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

        {/* ================= LARGER 4-COLUMN PRODUCT CARDS GRID ================= */}
        <motion.div
          layout
          className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7 lg:gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredProducts.map((product) => {
              const isAdded = addedId === product.id;

              return (
                <motion.div
                  layout
                  key={product.id}
                  initial={{ opacity: 0, scale: 0.94, y: 18 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -7 }}
                  className="group bg-white rounded-3xl border border-slate-100 hover:border-[#48AD3E]/30 shadow-[0_8px_32px_rgba(0,0,0,0.035)] hover:shadow-[0_16px_38px_rgba(31,42,140,0.09)] p-6 sm:p-7 flex flex-col justify-between transition-all duration-300"
                >
                  {/* Larger Product Image Area */}
                  <div className="w-full h-60 sm:h-68 lg:h-72 flex items-center justify-center overflow-hidden rounded-2xl bg-slate-50/50 p-4">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-contain group-hover:scale-108 transition-transform duration-500 ease-out"
                    />
                  </div>

                  {/* Bottom Info Row: Left Title & Price, Right Circular Bag Button */}
                  <div className="mt-6 pt-2 flex items-center justify-between gap-3">
                    <div className="text-left">
                      <h3 className="text-base sm:text-[17px] font-bold text-[#1F2A8C] group-hover:text-[#48AD3E] transition-colors leading-snug">
                        {product.name}
                      </h3>
                      <p className="mt-1.5 text-base font-bold text-[#48AD3E]">
                        {product.price}
                        <span className="text-xs font-normal text-slate-400 ml-1.5">
                          / {product.unit}
                        </span>
                      </p>
                    </div>

                    {/* Slightly Larger Circular Add-to-Cart Icon Button */}
                    <motion.button
                      whileHover={{ scale: 1.12 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleAdd(product)}
                      aria-label={`Add ${product.name} to cart`}
                      className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-colors duration-200 shadow-sm cursor-pointer ${
                        isAdded
                          ? "bg-[#1F2A8C] text-white"
                          : "bg-[#48AD3E] text-white hover:bg-[#3d9634]"
                      }`}
                    >
                      {isAdded ? (
                        <Check className="w-5 h-5 stroke-[2.5]" />
                      ) : (
                        <ShoppingBag className="w-5 h-5 fill-white/20 stroke-[2.2]" />
                      )}
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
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
              {/* নিচের মাঝখান (bottom-0 left-1/2) থেকে গোল হয়ে ওপরে ছড়িয়ে যাওয়ার লেয়ার */}
              <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 w-64 h-64 rounded-full bg-[#48AD3E] scale-0 group-hover:scale-125 transition-transform duration-500 ease-out pointer-events-none" />

              {/* বাটনের লেখা ও অ্যারো আইকন */}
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