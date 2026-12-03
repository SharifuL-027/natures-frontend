import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ChevronRight,
  ShoppingBag,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Snowflake,
  Minus,
  Plus,
  AlertCircle,
} from "lucide-react";
import { catalogApi } from "../../api/endpoints";
import { getErrorMessage } from "../../api/axios";
import { useCart } from "../../store/cartStore";
import { formatPrice } from "../shared/ProductCard";

const ProductDetails = () => {
  const { slug } = useParams();
  const addItem = useCart((s) => s.add);

  const [variantId, setVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const [added, setAdded] = useState(false);
  const inCart = useCart((s) => s.items.find((i) => i.variantId === variantId)?.quantity || 0);

  const { data, isPending, error } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => catalogApi.product(slug),
  });
  const product = data?.product;

  // Pick the first variant that is in stock (or just the first one) when the product loads
  useEffect(() => {
    if (!product) return;
    const first = product.variants.find((v) => v.stock > 0) || product.variants[0];
    setVariantId(first?._id || null);
    setQuantity(1);
    setImageIndex(0);
    setAdded(false);
  }, [product]);

  const variant = product?.variants.find((v) => v._id === variantId);

  // The cart lives in the browser, so guests can add products without logging in
  const onAdd = () => {
    addItem(product._id, variant._id, quantity);
    setAdded(true);
  };

  if (isPending) {
    return (
      <div className="min-h-[70vh] w-full bg-[#F7F4EB]/45 py-12">
        <div className="mx-auto max-w-360 px-4 sm:px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="aspect-square w-full animate-pulse rounded-3xl bg-white shadow-xs" />
            <div className="space-y-4 rounded-3xl bg-white p-8 shadow-xs">
              <div className="h-6 w-1/3 animate-pulse rounded-full bg-slate-100" />
              <div className="h-10 w-3/4 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-8 w-1/4 animate-pulse rounded-xl bg-emerald-50" />
              <div className="h-28 w-full animate-pulse rounded-2xl bg-slate-50" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    const notFound = error?.response?.status === 404;
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center bg-[#F7F4EB]/45 px-4 py-20 text-center">
        <div className="max-w-md rounded-3xl border border-[#48AD3E]/20 bg-white p-8 shadow-sm">
          <p className="text-xl outfit-bold text-[#1F2A8C]">
            {notFound ? "Product not found" : getErrorMessage(error)}
          </p>
          <Link
            to="/products"
            className="mt-5 inline-flex items-center justify-center rounded-full bg-[#48AD3E] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#1F2A8C]"
          >
            Back to products
          </Link>
        </div>
      </div>
    );
  }

  const maxQty = variant ? Math.max(Math.min(variant.stock, 20), 0) : 0;
  const canAddMore = variant ? inCart + quantity <= maxQty : false;
  const outOfStock = !variant || variant.stock <= 0;
  const hasDiscount = variant?.compareAtPrice > variant?.price;
  const subscriberPrice =
    product.isSubscribable && product.subscriptionDiscountPercent > 0 && variant
      ? Math.round(variant.price * (1 - product.subscriptionDiscountPercent / 100) * 100) / 100
      : null;

  return (
    <div className="min-h-[85vh] w-full bg-[#F7F4EB]/45 pb-20 pt-8 sm:pt-10">
      <div className="mx-auto max-w-360 px-4 sm:px-6 lg:px-10">
        {/* ================= BREADCRUMB ================= */}
        <nav
          aria-label="Breadcrumb"
          className="mb-7 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-500"
        >
          <Link to="/" className="hover:text-[#48AD3E] transition-colors">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#48AD3E]" />
          <Link to="/products" className="hover:text-[#48AD3E] transition-colors">
            Products
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#48AD3E]" />
          <span className="text-[#1F2A8C] font-bold">{product.name}</span>
        </nav>

        {/* ================= MAIN 2-COLUMN SHOWCASE ================= */}
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* LEFT COLUMN: 1:1 IMAGE GALLERY (5 Columns) */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="rounded-3xl border border-[#48AD3E]/15 bg-white p-4 sm:p-5 shadow-[0_12px_36px_rgba(31,42,140,0.06)]">
              {/* 1:1 Unrounded Product Image */}
              <div className="relative aspect-square w-full overflow-hidden rounded-none bg-[#F7F4EB]/50">
                {product.images?.[imageIndex]?.url ? (
                  <img
                    src={product.images[imageIndex].url}
                    alt={product.name}
                    className="h-full w-full object-cover rounded-none transition-transform duration-500 hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm font-medium text-slate-400">
                    No image
                  </div>
                )}

                {product.isSubscribable && (
                  <span className="absolute left-3 top-3 rounded-full bg-[#48AD3E] px-3.5 py-1 text-xs font-bold text-white shadow-sm">
                    Subscribe &amp; Save
                  </span>
                )}
              </div>

              {/* Thumbnail Switcher */}
              {product.images?.length > 1 && (
                <div className="mt-4 flex flex-wrap gap-2.5">
                  {product.images.map((img, i) => (
                    <button
                      key={img.url + i}
                      type="button"
                      onClick={() => setImageIndex(i)}
                      className={`h-16 w-16 sm:h-18 sm:w-18 overflow-hidden rounded-none border-2 transition-all cursor-pointer ${
                        i === imageIndex
                          ? "border-[#48AD3E] ring-2 ring-[#48AD3E]/25 scale-105"
                          : "border-slate-200 opacity-75 hover:opacity-100"
                      }`}
                    >
                      <img src={img.url} alt="" className="h-full w-full object-cover rounded-none" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {/* RIGHT COLUMN: PRODUCT DETAILS & ACTIONS (7 Columns) */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 rounded-3xl border border-[#48AD3E]/15 bg-white p-6 sm:p-9 lg:p-10 shadow-[0_12px_36px_rgba(31,42,140,0.06)]"
          >
            {/* Title */}
            <h1 className="text-2xl sm:text-3xl lg:text-[38px] outfit-bold text-[#1F2A8C] leading-tight tracking-tight">
              {product.name}
            </h1>

            {/* Price Row */}
            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl sm:text-4xl outfit-bold text-[#48AD3E]">
                {variant ? formatPrice(variant.price) : "-"}
              </span>
              {hasDiscount && (
                <span className="text-base sm:text-lg font-medium text-slate-400 line-through">
                  {formatPrice(variant.compareAtPrice)}
                </span>
              )}
              {variant?.label && (
                <span className="rounded-full bg-[#F7F4EB] px-3 py-1 text-xs font-bold text-[#1F2A8C]">
                  {variant.label}
                </span>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="mt-5 whitespace-pre-line text-sm sm:text-[15px] text-slate-600 dm-medium leading-relaxed border-t border-slate-100 pt-5">
                {product.description}
              </p>
            )}

            {/* Sizes / Variants */}
            {product.variants.length > 0 && (
              <div className="mt-7">
                <p className="mb-2.5 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#1F2A8C]">
                  Size
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((v) => {
                    const isSelected = v._id === variantId;
                    return (
                      <button
                        key={v._id}
                        type="button"
                        onClick={() => {
                          setVariantId(v._id);
                          setQuantity(1);
                          setAdded(false);
                        }}
                        className={`rounded-full border-2 px-5 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#48AD3E] bg-[#48AD3E] text-white shadow-sm"
                            : "border-slate-200 bg-[#F7F4EB]/40 text-[#1F2A8C] hover:border-[#48AD3E]"
                        } ${v.stock <= 0 ? "opacity-45" : ""}`}
                      >
                        {v.label}
                        {v.stock <= 0 && (
                          <span className="ml-1 text-xs font-normal">(out)</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity + Signature Add to Cart Button */}
            <div className="mt-7 flex flex-wrap items-center gap-4">
              {/* Pill Quantity Selector */}
              <div className="inline-flex h-12 items-center rounded-full border-2 border-slate-200 bg-[#F7F4EB]/40 px-1.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(q - 1, 1))}
                  disabled={quantity <= 1}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#1F2A8C] transition hover:bg-white disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4 stroke-[2.5]" />
                </button>
                <span className="w-11 text-center text-sm sm:text-base font-bold text-[#1F2A8C]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(q + 1, maxQty))}
                  disabled={quantity >= maxQty}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#1F2A8C] transition hover:bg-white disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                </button>
              </div>

              {/* Signature Bottom-Center Circle Fill Add to Cart Button */}
              <motion.button
                type="button"
                onClick={onAdd}
                disabled={outOfStock || !canAddMore}
                whileHover={{ scale: outOfStock || !canAddMore ? 1 : 1.03 }}
                whileTap={{ scale: outOfStock || !canAddMore ? 1 : 0.97 }}
                className="group relative inline-flex h-12 min-w-[200px] items-center justify-center gap-2 overflow-hidden rounded-full bg-[#48AD3E] px-8 text-sm font-bold text-white shadow-md shadow-[#48AD3E]/25 transition-all disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                {!outOfStock && canAddMore && (
                  <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 h-64 w-64 rounded-full bg-[#1F2A8C] scale-0 transition-transform duration-500 ease-out group-hover:scale-125 pointer-events-none" />
                )}
                <ShoppingBag className="relative z-10 h-4 w-4 stroke-[2.3]" />
                <span className="relative z-10">
                  {outOfStock ? "Out of stock" : "Add to cart"}
                </span>
              </motion.button>
            </div>

            {/* Stock / Cart Status Messages */}
            {variant && variant.stock > 0 && variant.stock <= 5 && (
              <p className="mt-3 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-amber-600">
                <AlertCircle className="h-4 w-4" />
                Only {variant.stock} left
              </p>
            )}

            {!outOfStock && !canAddMore && (
              <p className="mt-3 text-xs sm:text-sm font-medium text-amber-700">
                You already have the maximum available in your cart.
              </p>
            )}

            {added && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#48AD3E]/30 bg-[#48AD3E]/10 px-4 py-2 text-xs sm:text-sm font-semibold text-[#1F2A8C]"
              >
                <CheckCircle2 className="h-4 w-4 text-[#48AD3E]" />
                <span>Added to your cart.</span>
                <Link
                  to="/cart"
                  className="font-bold text-[#48AD3E] underline underline-offset-4 hover:text-[#1F2A8C]"
                >
                  View cart
                </Link>
              </motion.div>
            )}

            {/* ================= MONTHLY SUBSCRIPTION CALLOUT BOX ================= */}
            {product.isSubscribable && (
              <div className="mt-8 rounded-3xl border border-[#48AD3E]/30 bg-[#F7F4EB] p-6 sm:p-7">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#48AD3E] text-white shadow-xs">
                    <CalendarCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-base sm:text-lg outfit-bold text-[#1F2A8C]">
                      Get it delivered every morning
                    </p>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dm-medium leading-relaxed">
                      Subscribe monthly: daily, alternate days or chosen weekdays. You pay at the start of each month.
                      {subscriberPrice !== null && (
                        <>
                          {" "}
                          Subscribers pay{" "}
                          <b className="text-[#48AD3E]">
                            {formatPrice(subscriberPrice)}
                          </b>{" "}
                          per {variant.label} ({product.subscriptionDiscountPercent}% off).
                        </>
                      )}
                    </p>

                    <div className="mt-4">
                      <Link
                        to={`/subscribe?product=${product.slug}${variant ? `&variant=${variant._id}` : ""}`}
                        className="group relative inline-flex items-center justify-center overflow-hidden rounded-full bg-[#1F2A8C] px-7 py-3 text-xs sm:text-sm font-bold text-white shadow-sm transition-colors"
                      >
                        <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 h-56 w-56 rounded-full bg-[#48AD3E] scale-0 transition-transform duration-500 ease-out group-hover:scale-125 pointer-events-none" />
                        <span className="relative z-10">Subscribe</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ================= EXTRA DETAILS (SHELF LIFE & STORAGE) ================= */}
            {(product.shelfLifeDays || product.storageInfo) && (
              <dl className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5 border-t border-slate-100 pt-6 text-xs sm:text-sm">
                {product.shelfLifeDays > 0 && (
                  <div className="flex items-center gap-3 rounded-2xl bg-[#F7F4EB]/60 px-4 py-3">
                    <Clock className="h-4 w-4 text-[#48AD3E] shrink-0" />
                    <div className="flex gap-1.5">
                      <dt className="font-bold text-[#1F2A8C]">Shelf life:</dt>
                      <dd className="text-slate-600">{product.shelfLifeDays} days</dd>
                    </div>
                  </div>
                )}
                {product.storageInfo && (
                  <div className="flex items-center gap-3 rounded-2xl bg-[#F7F4EB]/60 px-4 py-3">
                    <Snowflake className="h-4 w-4 text-[#48AD3E] shrink-0" />
                    <div className="flex gap-1.5">
                      <dt className="font-bold text-[#1F2A8C]">Storage:</dt>
                      <dd className="text-slate-600">{product.storageInfo}</dd>
                    </div>
                  </div>
                )}
              </dl>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;