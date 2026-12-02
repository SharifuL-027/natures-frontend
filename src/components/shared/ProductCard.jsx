import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShoppingBag, ArrowUpRight } from "lucide-react";

export const formatPrice = (n) => `৳${Number(n || 0).toLocaleString("en-US")}`;

// Lowest active variant price, e.g. "From ৳60"
const ProductCard = ({ product }) => {
  const variants = product.variants || [];
  const cheapest = variants.reduce(
    (min, v) => (!min || v.price < min.price ? v : min),
    null
  );
  const inStock = variants.some((v) => v.stock > 0);
  const hasDiscount = cheapest?.compareAtPrice > cheapest?.price;

  return (
    <motion.div
      whileHover={{ y: -7 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="aspect-square w-full"
    >
      <Link
        to={`/products/${product.slug}`}
        className="group h-full w-full bg-white rounded-3xl border border-slate-100 hover:border-[#48AD3E]/30 shadow-[0_8px_32px_rgba(0,0,0,0.035)] hover:shadow-[0_16px_38px_rgba(31,42,140,0.09)] p-4 sm:p-5 flex flex-col justify-between transition-all duration-300"
      >
        {/* ================= 1:1 SQUARE IMAGE CONTAINER (NOT ROUNDED) ================= */}
        <div className="relative aspect-square w-full max-h-[66%] mx-auto overflow-hidden rounded-none bg-slate-50/60">
          {product.images?.[0]?.url ? (
            <img
              src={product.images[0].url}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover rounded-none transition-transform duration-500 ease-out group-hover:scale-108"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm font-medium text-slate-400">
              No image
            </div>
          )}

          {/* Top-Left Status Badges */}
          <div className="absolute left-2.5 top-2.5 flex flex-col gap-1.5">
            {product.isSubscribable && (
              <span className="rounded-full bg-[#48AD3E] px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-white shadow-xs">
                Subscribe &amp; save
              </span>
            )}
            {!inStock && (
              <span className="rounded-full bg-slate-800/90 backdrop-blur-xs px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-white shadow-xs">
                Out of stock
              </span>
            )}
          </div>
        </div>

        {/* ================= BOTTOM INFO ROW ================= */}
        <div className="mt-3 pt-1 flex items-end justify-between gap-2.5">
          <div className="text-left min-w-0">
            <h3 className="line-clamp-1 text-sm sm:text-base font-bold text-[#1F2A8C] group-hover:text-[#48AD3E] transition-colors leading-snug">
              {product.name}
            </h3>

            <p className="mt-0.5 text-[11px] sm:text-xs text-slate-500 dm-medium">
              {variants.length > 1
                ? `${variants.length} sizes`
                : variants[0]?.label}
            </p>

            {/* Price Row */}
            <div className="mt-1 flex items-baseline gap-1.5">
              {variants.length > 1 && (
                <span className="text-[11px] font-medium text-slate-400">
                  From
                </span>
              )}
              <span className="text-sm sm:text-base font-bold text-[#48AD3E]">
                {cheapest ? formatPrice(cheapest.price) : "-"}
              </span>
              {hasDiscount && (
                <span className="text-xs text-slate-400 line-through">
                  {formatPrice(cheapest.compareAtPrice)}
                </span>
              )}
            </div>
          </div>

          {/* Right Circular Action Icon Badge */}
          <span
            aria-hidden="true"
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 shadow-sm ${
              inStock
                ? "bg-[#48AD3E] text-white group-hover:bg-[#1F2A8C] group-hover:scale-110"
                : "bg-slate-200 text-slate-500"
            }`}
          >
            {inStock ? (
              <ShoppingBag className="w-4 h-4 fill-white/20 stroke-[2.2]" />
            ) : (
              <ArrowUpRight className="w-4 h-4 stroke-[2.2]" />
            )}
          </span>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;