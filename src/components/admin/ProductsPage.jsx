import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Package,
  CheckCircle2,
  CalendarSync,
  Plus,
  Search,
  Pencil,
  Power,
  X,
  ImageOff,
} from "lucide-react";
import { adminProductApi } from "../../api/admin";
import { Badge, ErrorBox, inputClass } from "../admin/adminUi";

const priceRange = (variants = []) => {
  const prices = variants.filter((v) => v.isActive).map((v) => v.price);
  if (!prices.length) return "-";
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? `৳${min}` : `৳${min} - ৳${max}`;
};

const ProductsPage = () => {
  const queryClient = useQueryClient();
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const params = {
    page,
    limit: 10,
    ...(search && { q: search }),
    ...(status && { isActive: status }),
  };

  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "products", params],
    queryFn: () => adminProductApi.list(params),
  });

  // Deactivated products can be switched back on with the same button
  const toggleActive = useMutation({
    mutationFn: (product) =>
      product.isActive
        ? adminProductApi.deactivate(product._id)
        : adminProductApi.update(product._id, { isActive: true }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] }),
  });

  const onSearch = (e) => {
    e.preventDefault();
    setSearch(input.trim());
    setPage(1);
  };

  const products = data?.products || [];
  const pagination = data?.pagination;
  const totalCount = pagination?.total ?? products.length;
  const activeOnPage = products.filter((p) => p.isActive).length;
  const subscribableOnPage = products.filter((p) => p.isSubscribable).length;

  return (
    <div className="space-y-6">
      {/* ================= TOP HEADER & ADD PRODUCT ACTION ================= */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#495057]">Store Products</h2>
          <p className="mt-0.5 text-xs sm:text-[13px] text-slate-400">
            Manage dairy products, pack sizes, stock availability, and subscription eligibility.
          </p>
        </div>

        <Link
          to="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-md bg-[#0AB39C] px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-white shadow-xs transition hover:bg-[#099885]"
        >
          <Plus className="h-4 w-4" />
          <span>New product</span>
        </Link>
      </div>

      {/* ================= VELZON KPI SUMMARY CARDS ================= */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Products
            </span>
            <span className="text-xs font-semibold text-[#405189]">
              Catalog
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                {totalCount}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                Matching filter results
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#405189]/12 text-[#405189]">
              <Package className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active (This Page)
            </span>
            <span className="text-xs font-semibold text-[#0AB39C]">
              Live in shop
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                {activeOnPage}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                Visible to customers
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0AB39C]/12 text-[#0AB39C]">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Subscribable (This Page)
            </span>
            <span className="text-xs font-semibold text-[#D99B26]">
              Monthly plan
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                {subscribableOnPage}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                Eligible for recurring delivery
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F7B84B]/15 text-[#D99B26]">
              <CalendarSync className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      {/* ================= SEARCH & STATUS FILTER BAR ================= */}
      <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
        <form onSubmit={onSearch} className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className={`${inputClass} pl-9`}
              placeholder="Search by product name..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </div>

          <select
            className={`${inputClass} w-full sm:max-w-44`}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#405189] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-[#32406e] cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search</span>
          </button>

          {(search || status) && (
            <button
              type="button"
              onClick={() => {
                setInput("");
                setSearch("");
                setStatus("");
                setPage(1);
              }}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-[#F3F3F9] px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-200/70 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </form>
      </div>

      <ErrorBox error={error || toggleActive.error} />

      {/* ================= MAIN PRODUCTS TABLE CARD ================= */}
      <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <h3 className="text-[15px] font-bold text-[#495057]">Product List</h3>
          <span className="rounded bg-[#F3F3F9] px-2.5 py-1 text-xs font-semibold text-slate-500">
            Showing {products.length} of {totalCount}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-185 text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-[#F3F6F9] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5 text-center">Stock</th>
                <th className="px-5 py-3.5">Tags</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isPending &&
                [0, 1, 2, 3, 4].map((i) => (
                  <tr key={i}>
                    <td colSpan="6" className="px-5 py-4">
                      <div className="h-10 w-full animate-pulse rounded-lg bg-slate-100" />
                    </td>
                  </tr>
                ))}

              {!isPending && !products.length && (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-12 text-center text-sm text-slate-400"
                  >
                    No products found matching your criteria.
                  </td>
                </tr>
              )}

              {!isPending &&
                products.map((p) => {
                  const totalStock = p.variants.reduce(
                    (sum, v) => sum + v.stock,
                    0
                  );
                  return (
                    <tr
                      key={p._id}
                      className="transition-colors hover:bg-[#F3F6F9]/60"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3.5">
                          {p.images?.[0]?.url ? (
                            <img
                              src={p.images[0].url}
                              alt={p.name}
                              className="h-11 w-11 shrink-0 rounded-lg border border-slate-200/80 bg-[#F3F6F9] object-cover"
                            />
                          ) : (
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200/80 bg-[#F3F6F9] text-slate-400">
                              <ImageOff className="h-4 w-4" />
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-[#495057]">{p.name}</p>
                            <p className="mt-0.5 text-xs text-slate-400">
                              {p.variants.length} variant(s)
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 font-bold text-[#495057]">
                        {priceRange(p.variants)}
                      </td>

                      <td className="px-5 py-3.5 text-center">
                        <span
                          className={`inline-flex h-7 min-w-8 items-center justify-center rounded-md px-2 text-xs font-bold ${
                            totalStock > 0
                              ? "bg-[#405189]/10 text-[#405189]"
                              : "bg-[#F06548]/12 text-[#F06548]"
                          }`}
                        >
                          {totalStock}
                        </span>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {p.isSubscribable && (
                            <Badge tone="amber">Subscription</Badge>
                          )}
                          {p.isFeatured && <Badge tone="green">Featured</Badge>}
                          {!p.isSubscribable && !p.isFeatured && (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <Badge tone={p.isActive ? "green" : "gray"}>
                          {p.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <Link
                            to={`/admin/products/${p._id}/edit`}
                            className="inline-flex items-center gap-1 rounded-md bg-[#405189]/10 px-3 py-1.5 text-xs font-bold text-[#405189] transition hover:bg-[#405189] hover:text-white"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Edit</span>
                          </Link>

                          <button
                            type="button"
                            disabled={toggleActive.isPending}
                            onClick={() => toggleActive.mutate(p)}
                            className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-bold transition disabled:opacity-50 cursor-pointer ${
                              p.isActive
                                ? "bg-[#F06548]/10 text-[#F06548] hover:bg-[#F06548] hover:text-white"
                                : "bg-[#0AB39C]/12 text-[#0AB39C] hover:bg-[#0AB39C] hover:text-white"
                            }`}
                          >
                            <Power className="h-3 w-3" />
                            <span>{p.isActive ? "Deactivate" : "Activate"}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ================= VELZON PAGINATION BAR ================= */}
      {pagination && pagination.pages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-white px-5 py-3.5 text-sm shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
          <p className="text-xs sm:text-[13px] font-medium text-slate-500">
            Showing page{" "}
            <span className="font-bold text-[#495057]">{pagination.page}</span>{" "}
            of{" "}
            <span className="font-bold text-[#495057]">
              {pagination.pages}
            </span>{" "}
            <span className="text-slate-400">({pagination.total} products)</span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-md border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-[#405189] hover:bg-[#405189] hover:text-white disabled:pointer-events-none disabled:opacity-45 cursor-pointer"
            >
              Previous
            </button>

            <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-md bg-[#405189] px-2.5 text-xs font-bold text-white shadow-2xs">
              {pagination.page}
            </span>

            <button
              type="button"
              disabled={page >= pagination.pages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-md border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-[#405189] hover:bg-[#405189] hover:text-white disabled:pointer-events-none disabled:opacity-45 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;