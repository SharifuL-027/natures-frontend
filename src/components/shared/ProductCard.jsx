import { Link } from "react-router-dom";

export const formatPrice = (n) => `৳${Number(n || 0).toLocaleString("en-US")}`;

// Lowest active variant price, e.g. "From ৳60"
const ProductCard = ({ product }) => {
  const variants = product.variants || [];
  const cheapest = variants.reduce((min, v) => (!min || v.price < min.price ? v : min), null);
  const inStock = variants.some((v) => v.stock > 0);
  const hasDiscount = cheapest?.compareAtPrice > cheapest?.price;

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-emerald-100 bg-white transition hover:shadow-lg"
    >
      <div className="relative aspect-square overflow-hidden bg-emerald-50/50">
        {product.images?.[0]?.url ? (
          <img
            src={product.images[0].url}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">No image</div>
        )}

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.isSubscribable && (
            <span className="rounded-full bg-[#48AD3E] px-2.5 py-1 text-[11px] font-bold text-white">Subscribe &amp; save</span>
          )}
          {!inStock && (
            <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-white">Out of stock</span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="line-clamp-2 font-bold text-[#1F2A8C]">{product.name}</h3>
        <p className="text-xs text-slate-500">
          {variants.length > 1 ? `${variants.length} sizes` : variants[0]?.label}
        </p>
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          {variants.length > 1 && <span className="text-xs text-slate-500">From</span>}
          <span className="text-lg font-bold text-[#48AD3E]">{cheapest ? formatPrice(cheapest.price) : "-"}</span>
          {hasDiscount && <span className="text-sm text-slate-400 line-through">{formatPrice(cheapest.compareAtPrice)}</span>}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;