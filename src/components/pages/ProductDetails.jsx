import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { catalogApi, cartApi } from "../../api/endpoints";
import { getErrorMessage } from "../../api/axios";
import { useAuth } from "../../store/authStore";
import { formatPrice } from "../shared/ProductCard";

const ProductDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [variantId, setVariantId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const [added, setAdded] = useState(false);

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

  const addToCart = useMutation({
    mutationFn: () => cartApi.add(product._id, variant._id, quantity),
    onSuccess: () => {
      setAdded(true);
      queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });

  const onAdd = () => {
    // The cart belongs to a logged-in user: send guests to login and bring them back here
    if (!user) {
      navigate("/login", { state: { from: `/products/${slug}` } });
      return;
    }
    setAdded(false);
    addToCart.mutate();
  };

  if (isPending) return <p className="py-20 text-center text-slate-500">Loading...</p>;

  if (error || !product) {
    const notFound = error?.response?.status === 404;
    return (
      <div className="py-20 text-center">
        <p className="text-lg font-semibold text-slate-700">{notFound ? "Product not found" : getErrorMessage(error)}</p>
        <Link to="/products" className="mt-4 inline-block font-semibold text-[#48AD3E] hover:underline">
          Back to products
        </Link>
      </div>
    );
  }

  const maxQty = variant ? Math.max(Math.min(variant.stock, 20), 0) : 0;
  const outOfStock = !variant || variant.stock <= 0;
  const hasDiscount = variant?.compareAtPrice > variant?.price;
  const subscriberPrice =
    product.isSubscribable && product.subscriptionDiscountPercent > 0 && variant
      ? Math.round(variant.price * (1 - product.subscriptionDiscountPercent / 100) * 100) / 100
      : null;

  return (
    <div className="mx-auto max-w-360 px-4 py-8 sm:px-6 lg:px-10">
      <p className="mb-6 text-sm text-slate-500">
        <Link to="/" className="hover:underline">Home</Link> / <Link to="/products" className="hover:underline">Products</Link> /{" "}
        <span className="text-slate-700">{product.name}</span>
      </p>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Gallery */}
        <div>
          <div className="aspect-square overflow-hidden rounded-2xl border border-emerald-100 bg-emerald-50/50">
            {product.images?.[imageIndex]?.url ? (
              <img src={product.images[imageIndex].url} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">No image</div>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {product.images.map((img, i) => (
                <button
                  key={img.url + i}
                  type="button"
                  onClick={() => setImageIndex(i)}
                  className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${i === imageIndex ? "border-[#48AD3E]" : "border-transparent"}`}
                >
                  <img src={img.url} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <h1 className="text-3xl font-bold text-[#1F2A8C]">{product.name}</h1>

          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-[#48AD3E]">{variant ? formatPrice(variant.price) : "-"}</span>
            {hasDiscount && <span className="text-lg text-slate-400 line-through">{formatPrice(variant.compareAtPrice)}</span>}
          </div>

          {product.description && <p className="mt-4 whitespace-pre-line text-slate-600">{product.description}</p>}

          {/* Sizes */}
          {product.variants.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-sm font-semibold text-[#1F2A8C]">Size</p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v._id}
                    type="button"
                    onClick={() => {
                      setVariantId(v._id);
                      setQuantity(1);
                      setAdded(false);
                    }}
                    className={`rounded-lg border-2 px-4 py-2 text-sm font-semibold transition ${
                      v._id === variantId
                        ? "border-[#48AD3E] bg-emerald-50 text-[#1F2A8C]"
                        : "border-slate-200 text-slate-600 hover:border-[#48AD3E]"
                    } ${v.stock <= 0 ? "opacity-50" : ""}`}
                  >
                    {v.label}
                    {v.stock <= 0 && <span className="ml-1 text-xs font-normal">(out)</span>}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + add to cart */}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-lg border border-slate-300">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(q - 1, 1))}
                disabled={quantity <= 1}
                className="h-11 w-11 text-xl disabled:opacity-40"
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="w-10 text-center font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(q + 1, maxQty))}
                disabled={quantity >= maxQty}
                className="h-11 w-11 text-xl disabled:opacity-40"
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <button
              type="button"
              onClick={onAdd}
              disabled={outOfStock || addToCart.isPending}
              className="h-11 rounded-lg bg-[#48AD3E] px-8 font-bold text-white transition hover:bg-[#3d9634] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {outOfStock ? "Out of stock" : addToCart.isPending ? "Adding..." : "Add to cart"}
            </button>
          </div>

          {variant && variant.stock > 0 && variant.stock <= 5 && (
            <p className="mt-2 text-sm font-medium text-amber-600">Only {variant.stock} left</p>
          )}

          {addToCart.error && (
            <p role="alert" className="mt-3 text-sm text-red-600">{getErrorMessage(addToCart.error)}</p>
          )}
          {added && (
            <p className="mt-3 text-sm font-medium text-green-700">
              Added to your cart.{" "}
              <Link to="/cart" className="underline">View cart</Link>
            </p>
          )}

          {/* Subscription box */}
          {product.isSubscribable && (
            <div className="mt-8 rounded-2xl border border-[#48AD3E]/40 bg-emerald-50/60 p-5">
              <p className="font-bold text-[#1F2A8C]">Get it delivered every morning</p>
              <p className="mt-1 text-sm text-slate-600">
                Subscribe monthly: daily, alternate days or chosen weekdays. You pay at the start of each month.
                {subscriberPrice !== null && (
                  <>
                    {" "}Subscribers pay <b>{formatPrice(subscriberPrice)}</b> per {variant.label} ({product.subscriptionDiscountPercent}% off).
                  </>
                )}
              </p>
              <Link
                to={`/subscribe?product=${product.slug}${variant ? `&variant=${variant._id}` : ""}`}
                className="mt-3 inline-block rounded-lg bg-[#1F2A8C] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#18226f]"
              >
                Subscribe
              </Link>
            </div>
          )}

          {/* Extra details */}
          {(product.shelfLifeDays || product.storageInfo) && (
            <dl className="mt-6 space-y-1 text-sm text-slate-600">
              {product.shelfLifeDays > 0 && (
                <div className="flex gap-2"><dt className="font-semibold text-[#1F2A8C]">Shelf life:</dt><dd>{product.shelfLifeDays} days</dd></div>
              )}
              {product.storageInfo && (
                <div className="flex gap-2"><dt className="font-semibold text-[#1F2A8C]">Storage:</dt><dd>{product.storageInfo}</dd></div>
              )}
            </dl>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;