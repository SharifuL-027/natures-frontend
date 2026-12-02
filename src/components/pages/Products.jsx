import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { catalogApi } from "../../api/endpoints";
import { getErrorMessage } from "../../api/axios";
import ProductCard from "../shared/ProductCard";

const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "name", label: "Name A-Z" },
];

const selectClass =
  "rounded-lg border border-emerald-200 bg-white px-3 py-2 text-sm text-[#1F2A8C] outline-none focus:border-[#48AD3E]";

const Products = () => {
  // Filters live in the URL, so links like /products?q=milk work and the back button behaves
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const sort = params.get("sort") || "newest";
  const subscribable = params.get("subscribable") === "true";
  const page = Number(params.get("page")) || 1;

  const [input, setInput] = useState(q);

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!("page" in patch)) next.delete("page"); // any filter change goes back to page 1
    setParams(next);
  };

  const query = { limit: 12, page, sort, ...(q && { q }), ...(subscribable && { subscribable: true }) };

  const { data, isPending, error, isPlaceholderData } = useQuery({
    queryKey: ["products", query],
    queryFn: () => catalogApi.products(query),
    placeholderData: keepPreviousData,
  });

  const products = data?.products || [];
  const pagination = data?.pagination;

  return (
    <div className="mx-auto max-w-360 px-4 py-8 sm:px-6 lg:px-10">
      <h1 className="text-3xl font-bold text-[#1F2A8C]">Our products</h1>
      <p className="mt-1 text-slate-600">Fresh from the farm, delivered to your door.</p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            update({ q: input.trim() });
          }}
          className="flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search products"
            className="w-56 rounded-lg border border-emerald-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#48AD3E] sm:w-72"
          />
          <button className="rounded-lg bg-[#48AD3E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3d9634]">Search</button>
        </form>

        <select value={sort} onChange={(e) => update({ sort: e.target.value === "newest" ? "" : e.target.value })} className={selectClass}>
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>

        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[#1F2A8C]">
          <input
            type="checkbox"
            checked={subscribable}
            onChange={(e) => update({ subscribable: e.target.checked ? "true" : "" })}
            className="accent-[#48AD3E]"
          />
          Subscription products only
        </label>

        {(q || subscribable || sort !== "newest") && (
          <button
            type="button"
            onClick={() => {
              setInput("");
              setParams({});
            }}
            className="text-sm text-slate-500 hover:underline"
          >
            Clear filters
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="mt-6 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {getErrorMessage(error)}
        </div>
      )}

      {isPending && <p className="mt-10 text-center text-slate-500">Loading products...</p>}

      {!isPending && !error && products.length === 0 && (
        <p className="mt-10 text-center text-slate-500">No products found.</p>
      )}

      <div className={`mt-6 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 xl:grid-cols-4 ${isPlaceholderData ? "opacity-60" : ""}`}>
        {products.map((p) => (
          <ProductCard key={p._id} product={p} />
        ))}
      </div>

      {pagination && pagination.pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3 text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => update({ page: String(page - 1) })}
            className="rounded-lg border border-emerald-200 bg-white px-4 py-2 font-medium text-[#1F2A8C] disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-slate-600">
            Page {pagination.page} of {pagination.pages}
          </span>
          <button
            type="button"
            disabled={page >= pagination.pages}
            onClick={() => update({ page: String(page + 1) })}
            className="rounded-lg border border-emerald-200 bg-white px-4 py-2 font-medium text-[#1F2A8C] disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Products;