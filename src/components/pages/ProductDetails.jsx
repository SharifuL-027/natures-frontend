import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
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
  ShieldCheck,
  Sunrise,
  Droplets,
  Sparkles,
  ZoomIn,
  Zap,
} from "lucide-react";
import { catalogApi } from "../../api/endpoints";
import { getErrorMessage } from "../../api/axios";
import { useCart } from "../../store/cartStore";
import { formatPrice } from "../shared/ProductCard";

const ProductDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const addItem = useCart((s) => s.add);

  const [variantId, setVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const [added, setAdded] = useState(false);

  // Image hover zoom coordinates
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");
  const [isZoomed, setIsZoomed] = useState(false);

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

  // Buy now: put the item in the cart (if there is room) and go straight to checkout
  const onBuyNow = () => {
    if (canAddMore) addItem(product._id, variant._id, quantity);
    navigate("/checkout");
  };

  const handleImageMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin(`${x}% ${y}%`);
  };

  if (isPending) {
    return (
      <div className="min-h-[75vh] w-full bg-[#F7F4EB]/50 py-12">
        <div className="mx-auto max-w-360 px-4 sm:px-6 lg:px-10">
          <div className="mb-8 h-9 w-64 animate-pulse rounded-[10px] bg-white" />
          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-6">
              <div className="aspect-square w-full animate-pulse rounded-[10px] bg-white shadow-xs" />
              <div className="h-44 w-full animate-pulse rounded-[10px] bg-white shadow-xs" />
            </div>
            <div className="lg:col-span-7 space-y-5 rounded-[10px] bg-white p-10 shadow-xs">
              <div className="h-6 w-1/3 animate-pulse rounded-[10px] bg-slate-100" />
              <div className="h-11 w-3/4 animate-pulse rounded-[10px] bg-slate-100" />
              <div className="h-9 w-1/3 animate-pulse rounded-[10px] bg-emerald-50" />
              <div className="h-32 w-full animate-pulse rounded-[10px] bg-slate-50" />
              <div className="h-12 w-1/2 animate-pulse rounded-[10px] bg-slate-100" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    const notFound = error?.response?.status === 404;
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center bg-[#F7F4EB]/50 px-4 py-20 text-center">
        <div className="max-w-md rounded-[10px] border border-[#48AD3E]/20 bg-white p-9 shadow-[0_14px_40px_rgba(31,42,140,0.06)]">
          <p className="text-2xl outfit-bold text-[#1F2A8C]">
            {notFound ? "Product not found" : getErrorMessage(error)}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            The dairy product you are looking for may have moved or is temporarily unavailable.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center justify-center rounded-[10px] bg-[#48AD3E] px-8 py-3.5 text-sm font-bold text-white shadow-md shadow-[#48AD3E]/25 transition hover:bg-[#1F2A8C]"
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
  const discountPercent = hasDiscount
    ? Math.round(((variant.compareAtPrice - variant.price) / variant.compareAtPrice) * 100)
    : 0;
  const subscriberPrice =
    product.isSubscribable && product.subscriptionDiscountPercent > 0 && variant
      ? Math.round(variant.price * (1 - product.subscriptionDiscountPercent / 100) * 100) / 100
      : null;

  return (
    <div className="relative min-h-[85vh] w-full bg-gradient-to-b from-[#F7F4EB]/70 via-[#F7F4EB]/35 to-white pb-24 pt-8 sm:pt-11 overflow-hidden">
      {/* Subtle Ambient Brand Accents */}
      <div className="pointer-events-none absolute -top-28 right-0 h-96 w-96 rounded-full bg-[#48AD3E]/6 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -left-28 h-96 w-96 rounded-full bg-[#1F2A8C]/5 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-360 px-4 sm:px-6 lg:px-10">
        {/* ================= BREADCRUMB ================= */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 inline-flex flex-wrap items-center gap-1.5 rounded-[10px] border border-[#48AD3E]/15 bg-white/85 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-500 backdrop-blur-xs shadow-2xs"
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

        {/* ================= MAIN 2-COLUMN LEVEL-ALIGNED SHOWCASE ================= */}
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* LEFT COLUMN: IMAGE GALLERY + STORAGE & TRUST (5 Columns) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 space-y-6"
          >
            {/* 1. 1:1 Image Gallery Card */}
            <div className="rounded-[10px] border border-[#48AD3E]/15 bg-white p-4 sm:p-6 shadow-[0_18px_50px_rgba(31,42,140,0.07)]">
              <div
                onMouseEnter={() => setIsZoomed(true)}
                onMouseLeave={() => setIsZoomed(false)}
                onMouseMove={handleImageMouseMove}
                className="group relative aspect-square w-full overflow-hidden rounded-[10px] bg-[#F7F4EB]/55 cursor-zoom-in"
              >
                <AnimatePresence mode="wait">
                  {product.images?.[imageIndex]?.url ? (
                    <motion.img
                      key={product.images[imageIndex].url}
                      src={product.images[imageIndex].url}
                      alt={product.name}
                      initial={{ opacity: 0.4, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.4 }}
                      transition={{ duration: 0.28 }}
                      style={{
                        transformOrigin: zoomOrigin,
                        transform: isZoomed ? "scale(1.65)" : "scale(1)",
                      }}
                      className="h-full w-full object-contain transition-transform duration-200 ease-out"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm font-medium text-slate-400">
                      No image
                    </div>
                  )}
                </AnimatePresence>

                {/* Top-Left Subscription Badge */}
                {product.isSubscribable && (
                  <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-[10px] bg-[#48AD3E] px-3.5 py-1.5 text-xs font-bold text-white shadow-md shadow-[#48AD3E]/25">
                    <Sparkles className="h-3.5 w-3.5" />
                    Subscribe &amp; Save
                  </span>
                )}

                {/* Bottom-Right Subtle Zoom Hint */}
                {product.images?.[imageIndex]?.url && (
                  <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-[10px] bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#1F2A8C] opacity-80 shadow-xs backdrop-blur-xs transition-opacity group-hover:opacity-0">
                    <ZoomIn className="h-3.5 w-3.5 text-[#48AD3E]" />
                    Hover to zoom
                  </span>
                )}
              </div>

              {/* Thumbnail Switcher */}
              {product.images?.length > 1 && (
                <div className="mt-4 flex flex-wrap gap-3">
                  {product.images.map((img, i) => (
                    <button
                      key={img.url + i}
                      type="button"
                      onClick={() => setImageIndex(i)}
                      className={`h-16 w-16 sm:h-18 sm:w-18 overflow-hidden rounded-[10px] border-2 transition-all cursor-pointer ${
                        i === imageIndex
                          ? "border-[#48AD3E] ring-3 ring-[#48AD3E]/20 scale-105"
                          : "border-slate-200 opacity-70 hover:opacity-100 hover:border-[#48AD3E]/50"
                      }`}
                    >
                      <img
                        src={img.url}
                        alt=""
                        className="h-full w-full object-contain bg-white"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 2. Storage, Shelf Life & Farm Assurance Card */}
            <div className="rounded-[10px] border border-[#48AD3E]/15 bg-white p-5 sm:p-6 shadow-[0_14px_40px_rgba(31,42,140,0.05)]">
              {(product.shelfLifeDays > 0 || product.storageInfo) && (
                <dl className="mb-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                  {product.shelfLifeDays > 0 && (
                    <div className="flex items-center gap-3 rounded-[10px] border border-[#48AD3E]/15 bg-[#F7F4EB]/65 px-3.5 py-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white text-[#48AD3E] shadow-2xs">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Shelf life
                        </dt>
                        <dd className="font-bold text-[#1F2A8C] truncate">
                          {product.shelfLifeDays} days
                        </dd>
                      </div>
                    </div>
                  )}
                  {product.storageInfo && (
                    <div className="flex items-center gap-3 rounded-[10px] border border-[#48AD3E]/15 bg-[#F7F4EB]/65 px-3.5 py-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-white text-[#48AD3E] shadow-2xs">
                        <Snowflake className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Storage
                        </dt>
                        <dd className="font-bold text-[#1F2A8C] truncate">
                          {product.storageInfo}
                        </dd>
                      </div>
                    </div>
                  )}
                </dl>
              )}

              {/* Farm Assurance Trust Bar */}
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-[10px] border border-emerald-100/70 bg-[#F7F4EB]/50 p-3">
                  <ShieldCheck className="mx-auto h-5 w-5 text-[#48AD3E]" />
                  <p className="mt-1.5 text-[11px] font-bold leading-tight text-[#1F2A8C]">
                    100% Pure Raw
                  </p>
                </div>
                <div className="rounded-[10px] border border-emerald-100/70 bg-[#F7F4EB]/50 p-3">
                  <Sunrise className="mx-auto h-5 w-5 text-[#48AD3E]" />
                  <p className="mt-1.5 text-[11px] font-bold leading-tight text-[#1F2A8C]">
                    Morning Delivery
                  </p>
                </div>
                <div className="rounded-[10px] border border-emerald-100/70 bg-[#F7F4EB]/50 p-3">
                  <Droplets className="mx-auto h-5 w-5 text-[#48AD3E]" />
                  <p className="mt-1.5 text-[11px] font-bold leading-tight text-[#1F2A8C]">
                    Zero Preservatives
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* RIGHT COLUMN: PRODUCT DETAILS, ACTIONS & SUBSCRIPTION (7 Columns) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 rounded-[10px] border border-[#48AD3E]/15 bg-white p-6 sm:p-9 lg:p-11 shadow-[0_18px_50px_rgba(31,42,140,0.07)]"
          >
            {/* Top Brand & Stock Status Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#48AD3E]">
                <Droplets className="h-3.5 w-3.5" />
                Nature&apos;s Dairy Pure Selection
              </span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1 text-xs font-bold ${
                  outOfStock
                    ? "bg-red-50 text-red-600"
                    : "bg-[#48AD3E]/10 text-[#48AD3E]"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    outOfStock ? "bg-red-500" : "bg-[#48AD3E] animate-pulse"
                  }`}
                />
                {outOfStock ? "Out of stock" : "Farm Fresh & In Stock"}
              </span>
            </div>

            {/* Title */}
            <h1 className="mt-3 text-2xl sm:text-3xl lg:text-[40px] outfit-bold text-[#1F2A8C] leading-[1.16] tracking-tight">
              {product.name}
            </h1>

            {/* Price & Discount Highlight Row */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="text-3xl sm:text-4xl lg:text-[42px] outfit-bold text-[#48AD3E] tracking-tight">
                {variant ? formatPrice(variant.price) : "-"}
              </span>

              {hasDiscount && (
                <>
                  <span className="text-base sm:text-lg font-medium text-slate-400 line-through">
                    {formatPrice(variant.compareAtPrice)}
                  </span>
                  <span className="rounded-[10px] bg-[#1F2A8C] px-3 py-1 text-xs font-bold text-white">
                    Save {discountPercent}%
                  </span>
                </>
              )}

              {variant?.label && (
                <span className="rounded-[10px] border border-[#48AD3E]/25 bg-[#F7F4EB] px-3.5 py-1 text-xs font-bold text-[#1F2A8C]">
                  {variant.label}
                </span>
              )}
            </div>

            {/* Description */}
            {product.description && (
              <p className="mt-6 whitespace-pre-line text-sm sm:text-[15.5px] text-slate-600 dm-medium leading-relaxed border-t border-slate-100 pt-6">
                {product.description}
              </p>
            )}

            {/* Sizes / Variants */}
            {product.variants.length > 0 && (
              <div className="mt-7">
                <p className="mb-3 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#1F2A8C]">
                  Size
                </p>
                <div className="flex flex-wrap gap-3">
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
                        className={`rounded-[10px] border-2 px-5 py-2.5 text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? "border-[#48AD3E] bg-[#48AD3E] text-white shadow-md shadow-[#48AD3E]/20 scale-[1.02]"
                            : "border-slate-200 bg-[#F7F4EB]/45 text-[#1F2A8C] hover:border-[#48AD3E] hover:bg-white"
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

            {/* Quantity + Add to Cart + Buy Now */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              {/* 10px Rounded Quantity Selector */}
              <div className="inline-flex h-13 items-center rounded-[10px] border-2 border-slate-200 bg-[#F7F4EB]/50 px-2">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(q - 1, 1))}
                  disabled={quantity <= 1}
                  className="flex h-9 w-9 items-center justify-center rounded-[10px] text-[#1F2A8C] transition hover:bg-white hover:shadow-2xs disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4 stroke-[2.5]" />
                </button>
                <span className="w-12 text-center text-base font-bold text-[#1F2A8C]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(q + 1, maxQty))}
                  disabled={quantity >= maxQty}
                  className="flex h-9 w-9 items-center justify-center rounded-[10px] text-[#1F2A8C] transition hover:bg-white hover:shadow-2xs disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                </button>
              </div>

              {/* Add to Cart Button */}
              <motion.button
                type="button"
                onClick={onAdd}
                disabled={outOfStock || !canAddMore}
                whileHover={{ scale: outOfStock || !canAddMore ? 1 : 1.03, y: -1 }}
                whileTap={{ scale: outOfStock || !canAddMore ? 1 : 0.97 }}
                className="group relative inline-flex h-13 min-w-[220px] items-center justify-center gap-2.5 overflow-hidden rounded-[10px] bg-[#48AD3E] px-9 text-sm font-bold text-white shadow-lg shadow-[#48AD3E]/25 transition-all disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                {!outOfStock && canAddMore && (
                  <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 h-68 w-68 rounded-full bg-[#1F2A8C] scale-0 transition-transform duration-500 ease-out group-hover:scale-125 pointer-events-none" />
                )}
                <ShoppingBag className="relative z-10 h-4 w-4 stroke-[2.3]" />
                <span className="relative z-10">
                  {outOfStock ? "Out of stock" : "Add to cart"}
                </span>
              </motion.button>

              {/* Buy Now Button */}
              <motion.button
                type="button"
                onClick={onBuyNow}
                disabled={outOfStock}
                whileHover={{ scale: outOfStock ? 1 : 1.03, y: -1 }}
                whileTap={{ scale: outOfStock ? 1 : 0.97 }}
                className="inline-flex h-13 min-w-[160px] items-center justify-center gap-2.5 rounded-[10px] border-2 border-[#1F2A8C] bg-white px-8 text-sm font-bold text-[#1F2A8C] transition-colors hover:bg-[#1F2A8C] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <Zap className="h-4 w-4 stroke-[2.3]" />
                <span>Buy now</span>
              </motion.button>
            </div>

            {/* Stock / Cart Status Messages */}
            {variant && variant.stock > 0 && variant.stock <= 5 && (
              <p className="mt-3.5 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-amber-600">
                <AlertCircle className="h-4 w-4" />
                Only {variant.stock} left
              </p>
            )}

            {!outOfStock && !canAddMore && (
              <p className="mt-3.5 text-xs sm:text-sm font-medium text-amber-700">
                You already have the maximum available in your cart.
              </p>
            )}

            {added && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 inline-flex items-center gap-2 rounded-[10px] border border-[#48AD3E]/30 bg-[#48AD3E]/10 px-4 py-2 text-xs sm:text-sm font-semibold text-[#1F2A8C]"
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

            {/* ================= MONTHLY SUBSCRIPTION CALLOUT (RIGHT SIDE) ================= */}
            {product.isSubscribable && (
              <div className="relative mt-9 overflow-hidden rounded-[10px] border border-[#48AD3E]/35 bg-gradient-to-br from-[#F7F4EB] via-[#F7F4EB] to-[#48AD3E]/10 p-6 sm:p-7">
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] bg-[#1F2A8C] text-white shadow-md shadow-[#1F2A8C]/20">
                    <CalendarCheck className="h-6 w-6 text-[#68D35E]" />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base sm:text-lg outfit-bold text-[#1F2A8C]">
                        Get it delivered every morning
                      </p>
                      {product.subscriptionDiscountPercent > 0 && (
                        <span className="rounded-[10px] bg-[#48AD3E] px-2.5 py-0.5 text-[11px] font-bold text-white">
                          {product.subscriptionDiscountPercent}% OFF
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dm-medium leading-relaxed">
                      Subscribe monthly: daily, alternate days or chosen weekdays. You pay at the start of each month.
                      {subscriberPrice !== null && (
                        <>
                          {" "}
                          Subscribers pay{" "}
                          <b className="text-[#48AD3E] font-extrabold">
                            {formatPrice(subscriberPrice)}
                          </b>{" "}
                          per {variant.label} ({product.subscriptionDiscountPercent}% off).
                        </>
                      )}
                    </p>

                    <div className="mt-4">
                      <Link
                        to={`/subscribe?product=${product.slug}${variant ? `&variant=${variant._id}` : ""}`}
                        className="group relative inline-flex items-center justify-center overflow-hidden rounded-[10px] bg-[#1F2A8C] px-7 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-[#1F2A8C]/20 transition-colors"
                      >
                        <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 h-56 w-56 rounded-full bg-[#48AD3E] scale-0 transition-transform duration-500 ease-out group-hover:scale-125 pointer-events-none" />
                        <span className="relative z-10">Subscribe</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;