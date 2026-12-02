import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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

  const params = { page, limit: 10, ...(search && { q: search }), ...(status && { isActive: status }) };

  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "products", params],
    queryFn: () => adminProductApi.list(params),
  });

  // Deactivated products can be switched back on with the same button
  const toggleActive = useMutation({
    mutationFn: (product) =>
      product.isActive ? adminProductApi.deactivate(product._id) : adminProductApi.update(product._id, { isActive: true }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "products"] }),
  });

  const onSearch = (e) => {
    e.preventDefault();
    setSearch(input.trim());
    setPage(1);
  };

  const products = data?.products || [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Products</h1>
        <Link to="/admin/products/new" className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800">
          + New product
        </Link>
      </div>

      <form onSubmit={onSearch} className="flex flex-wrap gap-2">
        <input
          className={`${inputClass} max-w-xs`}
          placeholder="Search by name"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <select
          className={`${inputClass} max-w-[10rem]`}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
        <button className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white">Search</button>
      </form>

      <ErrorBox error={error || toggleActive.error} />

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full min-w-160 text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Tags</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isPending && (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-slate-500">
                  Loading...
                </td>
              </tr>
            )}
            {!isPending && !products.length && (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-slate-500">
                  No products found
                </td>
              </tr>
            )}
            {products.map((p) => (
              <tr key={p._id} className="border-b last:border-0">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {p.images?.[0]?.url ? (
                      <img src={p.images[0].url} alt="" className="h-10 w-10 rounded object-cover" />
                    ) : (
                      <div className="h-10 w-10 rounded bg-slate-100" />
                    )}
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-slate-500">{p.variants.length} variant(s)</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">{priceRange(p.variants)}</td>
                <td className="px-4 py-3">{p.variants.reduce((sum, v) => sum + v.stock, 0)}</td>
                <td className="space-x-1 px-4 py-3">
                  {p.isSubscribable && <Badge tone="amber">Subscription</Badge>}
                  {p.isFeatured && <Badge tone="green">Featured</Badge>}
                </td>
                <td className="px-4 py-3">
                  <Badge tone={p.isActive ? "green" : "gray"}>{p.isActive ? "Active" : "Inactive"}</Badge>
                </td>
                <td className="space-x-3 px-4 py-3 text-right">
                  <Link to={`/admin/products/${p._id}/edit`} className="font-medium text-green-700 hover:underline">
                    Edit
                  </Link>
                  <button
                    type="button"
                    disabled={toggleActive.isPending}
                    onClick={() => toggleActive.mutate(p)}
                    className="font-medium text-slate-600 hover:underline disabled:opacity-50"
                  >
                    {p.isActive ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500">
            Page {pagination.page} of {pagination.pages} ({pagination.total} products)
          </span>
          <div className="space-x-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded border bg-white px-3 py-1 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= pagination.pages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded border bg-white px-3 py-1 disabled:opacity-50"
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