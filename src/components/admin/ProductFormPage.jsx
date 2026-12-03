import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminProductApi, uploadApi } from "../../api/admin";
import { getErrorMessage } from "../../api/axios";
import { ErrorBox, Field, inputClass } from "../admin/adminUi";

const UNITS = ["ml", "l", "g", "kg", "pcs"];

const emptyVariant = () => ({ label: "", unit: "l", price: "", compareAtPrice: "", stock: "0", isActive: true });

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  images: [],
  variants: [emptyVariant()],
  isSubscribable: false,
  subscriptionDiscountPercent: "0",
  shelfLifeDays: "",
  storageInfo: "",
  tags: "",
  isFeatured: false,
  isActive: true,
};

// API product -> form state (inputs work with strings)
const toForm = (p) => ({
  name: p.name || "",
  slug: p.slug || "",
  description: p.description || "",
  images: (p.images || []).map(({ url, publicId }) => ({ url, publicId })),
  variants: p.variants.map((v) => ({
    _id: v._id, // keep it: cart, orders and subscriptions point at the variant id
    label: v.label,
    unit: v.unit,
    price: String(v.price),
    compareAtPrice: v.compareAtPrice != null ? String(v.compareAtPrice) : "",
    stock: String(v.stock ?? 0),
    isActive: v.isActive,
  })),
  isSubscribable: Boolean(p.isSubscribable),
  subscriptionDiscountPercent: String(p.subscriptionDiscountPercent ?? 0),
  shelfLifeDays: p.shelfLifeDays != null ? String(p.shelfLifeDays) : "",
  storageInfo: p.storageInfo || "",
  tags: (p.tags || []).join(", "),
  isFeatured: Boolean(p.isFeatured),
  isActive: p.isActive !== false,
});

// "500" + unit "ml" -> "500 ml". Shoppers see this label, so a bare number would look wrong.
const variantLabel = (v) => {
  const label = v.label.trim();
  return /^\d+(\.\d+)?$/.test(label) ? `${label} ${v.unit}` : label;
};

// Form state -> API body. Optional empty fields are left out, because the backend rejects "".
const toPayload = (f) => ({
  name: f.name.trim(),
  ...(f.slug.trim() && { slug: f.slug.trim() }),
  description: f.description.trim(),
  images: f.images,
  variants: f.variants.map((v) => ({
    ...(v._id && { _id: v._id }),
    label: variantLabel(v),
    unit: v.unit,
    price: Number(v.price),
    ...(v.compareAtPrice !== "" && { compareAtPrice: Number(v.compareAtPrice) }),
    stock: Number(v.stock || 0),
    isActive: v.isActive,
  })),
  isSubscribable: f.isSubscribable,
  subscriptionDiscountPercent: Number(f.subscriptionDiscountPercent || 0),
  ...(f.shelfLifeDays !== "" && { shelfLifeDays: Number(f.shelfLifeDays) }),
  storageInfo: f.storageInfo.trim(),
  tags: f.tags.split(",").map((t) => t.trim()).filter(Boolean),
  isFeatured: f.isFeatured,
  isActive: f.isActive,
});

const ProductFormPage = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [imageUrl, setImageUrl] = useState("");

  const existing = useQuery({
    queryKey: ["admin", "product", id],
    queryFn: () => adminProductApi.get(id),
    enabled: isEdit,
  });

  useEffect(() => {
    if (existing.data) setForm(toForm(existing.data.product));
  }, [existing.data]);

  const save = useMutation({
    mutationFn: (payload) => (isEdit ? adminProductApi.update(id, payload) : adminProductApi.create(payload)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "product", id] });
      navigate("/admin/products");
    },
  });

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const onText = (e) => set({ [e.target.name]: e.target.value });
  const onCheck = (e) => set({ [e.target.name]: e.target.checked });

  const setVariant = (index, patch) =>
    setForm((f) => ({ ...f, variants: f.variants.map((v, i) => (i === index ? { ...v, ...patch } : v)) }));
  const addVariant = () => setForm((f) => ({ ...f, variants: [...f.variants, emptyVariant()] }));
  const removeVariant = (index) => setForm((f) => ({ ...f, variants: f.variants.filter((_, i) => i !== index) }));

  const onFiles = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = ""; // lets the same file be picked again
    if (!files.length) return;
    setUploading(true);
    setUploadError(null);
    try {
      const { images } = await uploadApi.images(files);
      setForm((f) => ({ ...f, images: [...f.images, ...images] }));
    } catch (err) {
      setUploadError(err);
    } finally {
      setUploading(false);
    }
  };

  const addImageUrl = () => {
    const url = imageUrl.trim();
    if (!url) return;
    set({ images: [...form.images, { url }] });
    setImageUrl("");
  };

  const removeImage = (index) => set({ images: form.images.filter((_, i) => i !== index) });

  const onSubmit = (e) => {
    e.preventDefault();
    save.mutate(toPayload(form));
  };

  if (isEdit && existing.isPending) return <p className="text-slate-500">Loading...</p>;
  if (isEdit && existing.isError) return <ErrorBox error={existing.error} />;

  return (
    <form onSubmit={onSubmit} className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{isEdit ? "Edit product" : "New product"}</h1>
        <Link to="/admin/products" className="text-sm text-slate-600 hover:underline">
          Back to products
        </Link>
      </div>

      <ErrorBox error={save.error} />

      {/* Basic info */}
      <section className="space-y-4 rounded-xl border bg-white p-5">
        <h2 className="font-semibold">Basic info</h2>
        <Field label="Name">
          <input name="name" value={form.name} onChange={onText} className={inputClass} required />
        </Field>
        <Field label="Slug (optional)" hint="Used in the product URL. Leave empty to create it from the name.">
          <input name="slug" value={form.slug} onChange={onText} className={inputClass} />
        </Field>
        <Field label="Description">
          <textarea name="description" value={form.description} onChange={onText} rows={4} className={inputClass} />
        </Field>
      </section>

      {/* Images */}
      <section className="space-y-4 rounded-xl border bg-white p-5">
        <h2 className="font-semibold">Images</h2>
        {form.images.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {form.images.map((img, i) => (
              <div key={`${img.url}-${i}`} className="relative">
                <img src={img.url} alt="" className="h-24 w-24 rounded-lg border object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute -right-2 -top-2 h-6 w-6 rounded-full bg-red-600 text-xs text-white"
                  aria-label="Remove image"
                >
                  ✕
                </button>
                {i === 0 && <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1 text-[10px] text-white">Main</span>}
              </div>
            ))}
          </div>
        )}
        <div>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={onFiles}
            disabled={uploading}
            className="text-sm"
          />
          <p className="mt-1 text-xs text-slate-500">JPG, PNG or WebP, up to 5 MB each, 8 images per product. The first image is the main one.</p>
          {uploading && <p className="mt-1 text-sm text-slate-600">Uploading...</p>}
          {uploadError && <p className="mt-1 text-sm text-red-600">{getErrorMessage(uploadError)}</p>}
        </div>
        <div className="flex gap-2">
          <input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Or paste an image URL"
            className={inputClass}
          />
          <button type="button" onClick={addImageUrl} className="rounded-lg border px-4 text-sm font-medium">
            Add
          </button>
        </div>
      </section>

      {/* Variants */}
      <section className="space-y-4 rounded-xl border bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Variants (sizes and prices)</h2>
          <button type="button" onClick={addVariant} className="text-sm font-medium text-green-700 hover:underline">
            + Add variant
          </button>
        </div>
        <p className="text-xs text-slate-500">
          Saved variants cannot be deleted, because orders and subscriptions use them. Untick &quot;Active&quot; to hide one.
        </p>

        {form.variants.map((v, i) => (
          <div key={v._id || `new-${i}`} className="grid grid-cols-2 gap-3 rounded-lg border p-3 md:grid-cols-6">
            <Field label="Label" hint="Shown to customers, e.g. 500 ml" className="col-span-2 md:col-span-1">
              <input
                value={v.label}
                onChange={(e) => setVariant(i, { label: e.target.value })}
                placeholder="1 L"
                className={inputClass}
                required
              />
            </Field>
            <Field label="Unit">
              <select value={v.unit} onChange={(e) => setVariant(i, { unit: e.target.value })} className={inputClass}>
                {UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Price (৳)">
              <input
                type="number"
                min="0"
                step="0.01"
                value={v.price}
                onChange={(e) => setVariant(i, { price: e.target.value })}
                className={inputClass}
                required
              />
            </Field>
            <Field label="Old price (৳)">
              <input
                type="number"
                min="0"
                step="0.01"
                value={v.compareAtPrice}
                onChange={(e) => setVariant(i, { compareAtPrice: e.target.value })}
                className={inputClass}
              />
            </Field>
            <Field label="Stock">
              <input
                type="number"
                min="0"
                step="1"
                value={v.stock}
                onChange={(e) => setVariant(i, { stock: e.target.value })}
                className={inputClass}
              />
            </Field>
            <div className="flex items-end justify-between gap-3 pb-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={v.isActive} onChange={(e) => setVariant(i, { isActive: e.target.checked })} />
                Active
              </label>
              {!v._id && form.variants.length > 1 && (
                <button type="button" onClick={() => removeVariant(i)} className="text-sm text-red-600 hover:underline">
                  Remove
                </button>
              )}
            </div>
          </div>
        ))}
      </section>

      {/* Subscription */}
      <section className="space-y-4 rounded-xl border bg-white p-5">
        <h2 className="font-semibold">Subscription</h2>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isSubscribable" checked={form.isSubscribable} onChange={onCheck} />
          Customers can subscribe to this product (monthly milk delivery)
        </label>
        {form.isSubscribable && (
          <Field label="Subscription discount (%)" hint="Taken off the variant price for subscribers" className="max-w-xs">
            <input
              type="number"
              name="subscriptionDiscountPercent"
              min="0"
              max="100"
              step="0.5"
              value={form.subscriptionDiscountPercent}
              onChange={onText}
              className={inputClass}
            />
          </Field>
        )}
      </section>

      {/* Extra details */}
      <section className="space-y-4 rounded-xl border bg-white p-5">
        <h2 className="font-semibold">Details</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Shelf life (days)">
            <input type="number" name="shelfLifeDays" min="0" value={form.shelfLifeDays} onChange={onText} className={inputClass} />
          </Field>
          <Field label="Storage info">
            <input name="storageInfo" value={form.storageInfo} onChange={onText} placeholder="Keep refrigerated" className={inputClass} />
          </Field>
        </div>
        <Field label="Tags" hint="Separate with commas">
          <input name="tags" value={form.tags} onChange={onText} placeholder="milk, fresh" className={inputClass} />
        </Field>
        <div className="flex flex-wrap gap-6 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="isFeatured" checked={form.isFeatured} onChange={onCheck} />
            Featured on the home page
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="isActive" checked={form.isActive} onChange={onCheck} />
            Active (visible in the shop)
          </label>
        </div>
      </section>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={save.isPending || uploading}
          className="rounded-lg bg-green-700 px-6 py-2.5 font-semibold text-white hover:bg-green-800 disabled:opacity-60"
        >
          {save.isPending ? "Saving..." : isEdit ? "Save changes" : "Create product"}
        </button>
        <Link to="/admin/products" className="rounded-lg border px-6 py-2.5 font-medium">
          Cancel
        </Link>
      </div>
    </form>
  );
};

export default ProductFormPage;