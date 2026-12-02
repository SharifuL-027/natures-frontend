import { create } from "zustand";
import { persist } from "zustand/middleware";

export const MAX_QTY = 20; // same limit as the backend

/**
 * Shopping cart, kept in the browser (localStorage) so guests can shop without an account.
 * It only stores ids and quantities. Prices and stock always come from the server
 * (POST /cart/preview), so a customer can never change a price from the browser.
 *
 * Usage: const items = useCart((s) => s.items);
 */
export const useCart = create(
  persist(
    (set) => ({
      items: [], // [{ productId, variantId, quantity }]

      add: (productId, variantId, quantity = 1) =>
        set((state) => {
          const existing = state.items.find((i) => i.variantId === variantId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.variantId === variantId ? { ...i, quantity: Math.min(i.quantity + quantity, MAX_QTY) } : i
              ),
            };
          }
          return { items: [...state.items, { productId, variantId, quantity: Math.min(quantity, MAX_QTY) }] };
        }),

      setQuantity: (variantId, quantity) =>
        set((state) => ({
          items: state.items.map((i) =>
            i.variantId === variantId ? { ...i, quantity: Math.min(Math.max(quantity, 1), MAX_QTY) } : i
          ),
        })),

      remove: (variantId) => set((state) => ({ items: state.items.filter((i) => i.variantId !== variantId) })),

      clear: () => set({ items: [] }),
    }),
    { name: "naturestock-cart" }
  )
);

// Number shown on the navbar badge
export const selectCartCount = (state) => state.items.reduce((n, i) => n + i.quantity, 0);