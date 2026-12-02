import { Link, useNavigate } from "react-router-dom";
import { useCart, MAX_QTY } from "../../store/cartStore";
import { useCartView } from "../../hooks/useCartView";
import { getErrorMessage } from "../../api/axios";
import { formatPrice } from "../../utils/Format";

const Cart = () => {
  const navigate = useNavigate();
  const { setQuantity, remove, clear } = useCart();
  const { items, cart, isPending, isFetching, error } = useCartView();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#1F2A8C]">Your cart is empty</h1>
        <p className="mt-2 text-slate-600">Add some fresh dairy products to get started.</p>
        <Link to="/products" className="mt-6 inline-block rounded-lg bg-[#48AD3E] px-6 py-3 font-bold text-white hover:bg-[#3d9634]">
          Browse products
        </Link>
      </div>
    );
  }

  const lines = cart?.lines || [];
  const unavailable = lines.filter((l) => !l.available);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-[#1F2A8C]">Shopping cart</h1>
        <button type="button" onClick={clear} className="text-sm text-slate-500 hover:underline">
          Empty cart
        </button>
      </div>

      {error && (
        <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {getErrorMessage(error)}
        </div>
      )}

      {isPending && <p className="mt-8 text-center text-slate-500">Loading your cart...</p>}

      {cart && (
        <div className={`mt-6 grid gap-8 lg:grid-cols-[1fr_340px] ${isFetching ? "opacity-70" : ""}`}>
          <ul className="space-y-4">
            {lines.map((l) => (
              <li key={l.variantId} className="flex gap-4 rounded-2xl border border-emerald-100 bg-white p-4">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-emerald-50/60">
                  {l.image && <img src={l.image} alt="" className="h-full w-full object-cover" />}
                </div>

                <div className="min-w-0 flex-1">
                  {l.slug ? (
                    <Link to={`/products/${l.slug}`} className="font-bold text-[#1F2A8C] hover:underline">
                      {l.name}
                    </Link>
                  ) : (
                    <p className="font-bold text-[#1F2A8C]">{l.name}</p>
                  )}
                  {l.variantLabel && <p className="text-sm text-slate-500">{l.variantLabel}</p>}
                  {l.price > 0 && <p className="mt-1 text-sm text-slate-600">{formatPrice(l.price)} each</p>}

                  {!l.available && <p className="mt-1 text-sm font-medium text-red-600">{l.issue}</p>}

                  <div className="mt-3 flex items-center gap-4">
                    <div className="flex items-center rounded-lg border border-slate-300">
                      <button
                        type="button"
                        onClick={() => setQuantity(l.variantId, l.quantity - 1)}
                        disabled={l.quantity <= 1}
                        className="h-9 w-9 text-lg disabled:opacity-40"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">{l.quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(l.variantId, l.quantity + 1)}
                        disabled={l.quantity >= MAX_QTY || (l.stock > 0 && l.quantity >= l.stock)}
                        className="h-9 w-9 text-lg disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <button type="button" onClick={() => remove(l.variantId)} className="text-sm text-red-600 hover:underline">
                      Remove
                    </button>
                  </div>
                </div>

                <p className="font-bold text-[#48AD3E]">{formatPrice(l.lineTotal)}</p>
              </li>
            ))}
          </ul>

          <aside className="h-fit rounded-2xl border border-emerald-100 bg-white p-5">
            <h2 className="font-bold text-[#1F2A8C]">Order summary</h2>
            <div className="mt-4 flex justify-between text-sm">
              <span className="text-slate-600">Subtotal ({cart.itemCount} items)</span>
              <span className="font-semibold">{formatPrice(cart.subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">Delivery charge is added at checkout, based on your area.</p>

            {unavailable.length > 0 && (
              <div className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                <p>Some items are not available. Remove them to continue.</p>
                <button
                  type="button"
                  onClick={() => unavailable.forEach((l) => remove(l.variantId))}
                  className="mt-2 font-semibold underline"
                >
                  Remove unavailable items
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={cart.hasIssues || isFetching}
              onClick={() => navigate("/checkout")}
              className="mt-5 w-full rounded-lg bg-[#48AD3E] py-3 font-bold text-white transition hover:bg-[#3d9634] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Checkout
            </button>
            <Link to="/products" className="mt-3 block text-center text-sm text-slate-600 hover:underline">
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
};

export default Cart;