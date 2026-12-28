import { useState, useMemo, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { catalogApi } from "../../api/endpoints";
import ProductCard from "../shared/ProductCard";

// Shown only when the shop has no products yet (or the API is not reachable)
// const fallbackProducts = [
//   {
//     _id: "1",
//     slug: "fresh-cow-milk-500ml",
//     name: "Fresh Cow Milk (500ml)",
//     isSubscribable: true,
//     images: [
//       {
//         url: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80",
//       },
//     ],
//     variants: [{ label: "500 ml Bottle", price: 50, stock: 25 }],
//   },
//   {
//     _id: "2",
//     slug: "pure-farm-cow-milk-1l",
//     name: "Pure Farm Cow Milk (1L)",
//     isSubscribable: true,
//     images: [
//       {
//         url: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80",
//       },
//     ],
//     variants: [
//       { label: "1 Litre Bottle", price: 95, compareAtPrice: 105, stock: 30 },
//     ],
//   },
//   {
//     _id: "3",
//     slug: "morning-raw-cow-milk-2l",
//     name: "Morning Raw Cow Milk (2L)",
//     isSubscribable: true,
//     images: [
//       {
//         url: "https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=600&q=80",
//       },
//     ],
//     variants: [{ label: "2 Litre Jar", price: 185, stock: 18 }],
//   },
//   {
//     _id: "4",
//     slug: "family-value-cow-milk-5l",
//     name: "Family Value Cow Milk (5L)",
//     isSubscribable: true,
//     images: [
//       {
//         url: "https://images.unsplash.com/photo-1600788907416-456578634209?auto=format&fit=crop&w=600&q=80",
//       },
//     ],
//     variants: [
//       { label: "5 Litre Can", price: 450, compareAtPrice: 480, stock: 12 },
//     ],
//   },
// ];

// Featured products first. If none are marked as featured, show the newest ones.
const fetchPopular = async () => {
  const featured = await catalogApi.products({ featured: true, limit: 8 });
  if (featured.products.length > 0) return featured.products;
  const latest = await catalogApi.products({ limit: 8, sort: "newest" });
  return latest.products;
};

const headingWords = "Our Popular Dairy Products".split(" ");

// Soft wave rise for heading words
const headingWordVariants = {
  hidden: { opacity: 0, y: 34, x: -10 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: [34, -7, 0],
    x: [-10, 2, 0],
    transition: {
      opacity: { duration: 0.45, delay, ease: "easeOut" },
      y: {
        duration: 0.78,
        delay,
        times: [0, 0.66, 1],
        ease: ["easeOut", "easeInOut"],
      },
      x: {
        duration: 0.78,
        delay,
        times: [0, 0.66, 1],
        ease: ["easeOut", "easeInOut"],
      },
    },
  }),
};

// Gentle wave rise for paragraph, tabs bar, and CTA wrapper
const waveBlockVariants = {
  hidden: { opacity: 0, y: 36, x: -12 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: [36, -6, 0],
    x: [-12, 2, 0],
    transition: {
      opacity: { duration: 0.48, delay, ease: "easeOut" },
      y: {
        duration: 0.82,
        delay,
        times: [0, 0.66, 1],
        ease: ["easeOut", "easeInOut"],
      },
      x: {
        duration: 0.82,
        delay,
        times: [0, 0.66, 1],
        ease: ["easeOut", "easeInOut"],
      },
    },
  }),
};

// One-by-one wave entrance for product cards
const cardWaveVariants = {
  hidden: { opacity: 0, y: 50, scale: 0.95 },
  visible: ({ index, baseDelay }) => {
    const delay = baseDelay + index * 0.14;
    return {
      opacity: 1,
      y: [50, -9, 0],
      scale: [0.95, 1.015, 1],
      transition: {
        opacity: { duration: 0.48, delay, ease: "easeOut" },
        y: {
          duration: 0.85,
          delay,
          times: [0, 0.65, 1],
          ease: ["easeOut", "easeInOut"],
        },
        scale: {
          duration: 0.85,
          delay,
          times: [0, 0.65, 1],
          ease: ["easeOut", "easeInOut"],
        },
      },
    };
  },
  exit: {
    opacity: 0,
    scale: 0.92,
    y: -12,
    transition: { duration: 0.22, ease: "easeIn" },
  },
};

const PopularProducts = () => {
  const sectionRef = useRef(null);
  const hasSwitchedTabRef = useRef(false);
  const isInView = useInView(sectionRef, {
    once: true,
    amount: 0.15,
    margin: "0px 0px -80px 0px",
  });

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

    // এক সারিতে ৩টি বড় কার্ড দেখানোর জন্য সর্বোচ্চ ৩টি (অথবা ২ সারিতে ৬টি চাইলে slice(0, 6)) প্রোডাক্ট নেওয়া হয়েছে
    return list.slice(0, 3);
  }, [activeTab, displayProducts, hasTabs]);

  return (
    <section
      ref={sectionRef}
      className="w-full py-20 sm:py-28 bg-white overflow-x-clip"
    >
      <div className="max-w-360 mx-auto px-4 sm:px-6 lg:px-10">
        {/* ================= SECTION HEADER ================= */}
        <div className="text-center max-w-2xl mx-auto">
          <h2
            aria-label="Our Popular Dairy Products"
            className="mt-2 text-3xl sm:text-4xl lg:text-[44px] outfit-bold text-[#1F2A8C] leading-tight tracking-tight"
          >
            <span aria-hidden="true">
              {headingWords.map((word, idx) => (
                <motion.span
                  key={`${word}-${idx}`}
                  custom={0.04 + idx * 0.09}
                  variants={headingWordVariants}
                  initial="hidden"
                  animate={isInView ? "visible" : "hidden"}
                  className="inline-block mr-[0.24em] last:mr-0"
                >
                  {word}
                </motion.span>
              ))}
            </span>
          </h2>

          <motion.p
            custom={0.34}
            variants={waveBlockVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="mt-3.5 text-sm sm:text-[15px] text-slate-500 dm-medium leading-relaxed"
          >
            100% pure, unprocessed cow milk collected fresh every morning from
            our pasture-raised farm cattle and delivered straight to your home.
          </motion.p>
        </div>

        {/* ================= FILTER TABS ================= */}
        {tabs.length > 1 && (
          <motion.div
            custom={0.4}
            variants={waveBlockVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="mt-10 flex flex-wrap items-center justify-center gap-3 sm:gap-6"
          >
            {tabs.map((cat) => {
              const isActive = activeTab === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    hasSwitchedTabRef.current = true;
                    setActiveTab(cat);
                  }}
                  className={`relative px-7 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-colors duration-200 cursor-pointer ${
                    isActive
                      ? "text-[#48AD3E]"
                      : "text-[#1F2A8C] hover:text-[#48AD3E]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="popularProductsActiveTab"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="pointer-events-none absolute inset-0 rounded-full border border-[#48AD3E] bg-[#48AD3E]/5 shadow-2xs"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </motion.div>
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
              filteredProducts.map((product, idx) => (
                <motion.div
                  layout
                  key={product._id || product.id || product.slug}
                  custom={{
                    index: idx,
                    baseDelay: hasSwitchedTabRef.current ? 0 : 0.44,
                  }}
                  variants={cardWaveVariants}
                  initial="hidden"
                  animate={isInView ? "visible" : "hidden"}
                  exit="exit"
                  className="w-full"
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
          </AnimatePresence>
        </motion.div>

        {/* ================= BOTTOM CENTER CTA BUTTON ================= */}
        <motion.div
          custom={0.82}
          variants={waveBlockVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          className="mt-14 flex justify-center"
        >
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
        </motion.div>
      </div>
    </section>
  );
};

export default PopularProducts;