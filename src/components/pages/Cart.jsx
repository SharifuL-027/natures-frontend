import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShoppingBag,
  X,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  AlertCircle,
  Sparkles,
  PackageOpen,
} from "lucide-react";
import { useCart, MAX_QTY } from "../../store/cartStore";
import { useCartView } from "../../hooks/useCartView";
import { getErrorMessage } from "../../api/axios";
import { formatPrice } from "../../utils/Format";

const Cart = () => {
  const navigate = useNavigate();
  const { setQuantity, remove, clear } = useCart();
  const { items, cart, isPending, isFetching, error } = useCartView();

  const lines = cart?.lines || [];
  const unavailable = lines.filter((l) => !l.available);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* ================= BACKDROP OVERLAY ================= */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
        onClick={() => navigate(-1)}
        className="fixed inset-0 bg-[#101854]/45 backdrop-blur-[2px]"
      />

      {/* ================= RIGHT SLIDE-OVER DRAWER ================= */}
      <motion.aside
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        transition={{ type: "spring", stiffness: 340, damping: 34 }}
        className="relative z-10 flex h-full w-full max-w-[460px] sm:max-w-[500px] flex-col bg-[#F7F4EB] shadow-2xl"
      >
        {/* 1. TOP STICKY HEADER */}
        <div className="flex items-center justify-between border-b border-emerald-100/90 bg-white px-5 py-4 sm:px-6 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#48AD3E]/12 text-[#48AD3E]">
              <ShoppingBag className="h-5 w-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl outfit-bold text-[#1F2A8C]">
                  Shopping cart
                </h1>
                {cart?.itemCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#48AD3E] px-1.5 text-[11px] font-bold text-white">
                    {cart.itemCount}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Farm-fresh dairy ready for delivery
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={clear}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-400 transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Empty cart</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Close cart"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F4EB] text-[#1F2A8C] transition hover:bg-[#1F2A8C] hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5 stroke-[2.4]" />
            </button>
          </div>
        </div>

        {/* Freshness Strip */}
        {items.length > 0 && (
          <div className="flex items-center justify-center gap-2 border-b border-emerald-100/80 bg-[#1F2A8C] px-4 py-2 text-xs font-medium text-white shrink-0">
            <Sparkles className="h-3.5 w-3.5 text-[#68D35E] shrink-0" />
            <span>Chilled &amp; hygienically sealed for doorstep delivery</span>
          </div>
        )}

        {/* 2. SCROLLABLE CART BODY */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs sm:text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span>{getErrorMessage(error)}</span>
            </div>
          )}

          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white text-[#48AD3E] shadow-sm border border-emerald-100">
                <PackageOpen className="h-9 w-9 stroke-[1.8]" />
              </div>
              <h2 className="mt-5 text-xl outfit-bold text-[#1F2A8C]">
                Your cart is empty
              </h2>
              <p className="mt-2 max-w-xs text-sm text-slate-500">
                Add some fresh dairy products to get started.
              </p>
              <Link
                to="/products"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#48AD3E] px-7 py-3 text-sm font-bold text-white shadow-md shadow-[#48AD3E]/20 transition hover:bg-[#3d9634]"
              >
                <span>Browse products</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : isPending ? (
            <p className="mt-8 text-center text-slate-500">
              Loading your cart...
            </p>
          ) : (
            cart && (
              <ul className={`space-y-3.5 ${isFetching ? "opacity-70" : ""}`}>
                {lines.map((l) => (
                  <li
                    key={l.variantId}
                    className={`group rounded-2xl border bg-white p-3.5 sm:p-4 shadow-2xs transition-all ${
                      !l.available
                        ? "border-red-200 bg-red-50/30"
                        : "border-emerald-100/90 hover:border-[#48AD3E]/40"
                    }`}
                  >
                    <div className="flex gap-3.5">
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-none border border-slate-100 bg-slate-50/60">
                        {l.image && (
                          <img
                            src={l.image}
                            alt={l.name || ""}
                            className="h-full w-full object-contain rounded-none"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            {l.slug ? (
                              <Link
                                to={`/products/${l.slug}`}
                                className="block truncate font-bold text-[#1F2A8C] hover:text-[#48AD3E] transition-colors"
                              >
                                {l.name}
                              </Link>
                            ) : (
                              <p className="truncate font-bold text-[#1F2A8C]">
                                {l.name}
                              </p>
                            )}

                            <div className="mt-1 flex flex-wrap items-center gap-2">
                              {l.variantLabel && (
                                <span className="rounded-md bg-[#F7F4EB] px-2 py-0.5 text-[11px] font-bold text-[#1F2A8C]">
                                  {l.variantLabel}
                                </span>
                              )}
                              {l.price > 0 && (
                                <span className="text-xs text-slate-500">
                                  {formatPrice(l.price)} each
                                </span>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => remove(l.variantId)}
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 cursor-pointer"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        {!l.available && (
                          <p className="mt-1.5 inline-flex items-center gap-1 rounded bg-red-100/80 px-2 py-0.5 text-xs font-medium text-red-600">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            <span>{l.issue}</span>
                          </p>
                        )}

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-full border border-slate-200 bg-[#F7F4EB]/70 p-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                setQuantity(l.variantId, l.quantity - 1)
                              }
                              disabled={l.quantity <= 1}
                              className="flex h-7 w-7 items-center justify-center rounded-full text-[#1F2A8C] transition hover:bg-white disabled:opacity-40 cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3.5 w-3.5 stroke-[2.5]" />
                            </button>
                            <span className="w-8 text-center text-sm font-bold text-[#1F2A8C]">
                              {l.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setQuantity(l.variantId, l.quantity + 1)
                              }
                              disabled={
                                l.quantity >= MAX_QTY ||
                                (l.stock > 0 && l.quantity >= l.stock)
                              }
                              className="flex h-7 w-7 items-center justify-center rounded-full text-[#1F2A8C] transition hover:bg-white disabled:opacity-40 cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                            </button>
                          </div>

                          <p className="font-bold text-[#48AD3E]">
                            {formatPrice(l.lineTotal)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )
          )}
        </div>

        {/* 3. STICKY BOTTOM SUMMARY & CHECKOUT FOOTER */}
        {items.length > 0 && cart && (
          <div className="border-t border-emerald-100 bg-white px-5 py-4 sm:px-6 sm:py-5 shadow-[0_-10px_28px_rgba(31,42,140,0.06)] shrink-0">
            {unavailable.length > 0 && (
              <div className="mb-3.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs sm:text-sm text-red-700">
                <p>Some items are not available. Remove them to continue.</p>
                <button
                  type="button"
                  onClick={() =>
                    unavailable.forEach((l) => remove(l.variantId))
                  }
                  className="mt-1.5 font-semibold underline cursor-pointer"
                >
                  Remove unavailable items
                </button>
              </div>
            )}

            <div className="flex items-baseline justify-between">
              <span className="text-sm font-bold text-[#1F2A8C]">
                Subtotal ({cart.itemCount} items)
              </span>
              <span className="text-xl outfit-bold text-[#1F2A8C]">
                {formatPrice(cart.subtotal)}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Delivery charge is added at checkout, based on your area.
            </p>

            <button
              type="button"
              disabled={cart.hasIssues || isFetching}
              onClick={() => navigate("/checkout")}
              className="group relative mt-4 flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#48AD3E] py-3.5 font-bold text-white shadow-lg shadow-[#48AD3E]/25 transition hover:bg-[#3d9634] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <span>Checkout</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <Link
              to="/products"
              className="mt-3 block text-center text-sm font-semibold text-slate-500 hover:text-[#1F2A8C] hover:underline"
            >
              Continue shopping
            </Link>
          </div>
        )}
      </motion.aside>
    </div>
  );
};

export default Cart;