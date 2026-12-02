import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { cartApi } from "../api/endpoints";
import { useCart } from "../store/cartStore";

/**
 * Asks the server for live prices, stock and problems for the browser cart.
 * Returns the usual query result plus `cart` = { lines, subtotal, itemCount, hasIssues }.
 */
export const useCartView = () => {
  const items = useCart((s) => s.items);

  const query = useQuery({
    queryKey: ["cart-preview", items],
    queryFn: () => cartApi.preview(items),
    enabled: items.length > 0,
    placeholderData: keepPreviousData,
  });

  return { ...query, items, cart: items.length ? query.data?.cart : { lines: [], subtotal: 0, itemCount: 0, hasIssues: false } };
};