import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Save,
  Package,
  Image as ImageIcon,
  Layers,
  CalendarSync,
  SlidersHorizontal,
  Plus,
  Trash2,
  UploadCloud,
  Link2,
  X,
  Info,
} from "lucide-react";
import { adminProductApi, uploadApi } from "../../api/admin";
import { getErrorMessage } from "../../api/axios";
import { ErrorBox, Field, inputClass } from "../admin/adminUi";

const UNITS = ["ml", "l", "g", "kg", "pcs"];

const emptyVariant = () => ({
  label: "",
  unit: "l",
  price: "",
  compareAtPrice: "",
  stock: "0",
  isActive: true,
});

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
    mutationFn: (payload) =>
      isEdit ? adminProductApi.update(id, payload) : adminProductApi.create(payload),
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
    setForm((f) => ({
      ...f,
      variants: f.variants.map((v, i) => (i === index ? { ...v, ...patch } : v)),
    }));
  const addVariant = () =>
    setForm((f) => ({ ...f, variants: [...f.variants, emptyVariant()] }));
  const removeVariant = (index) =>
    setForm((f) => ({ ...f, variants: f.variants.filter((_, i) => i !== index) }));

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

  const removeImage = (index) =>
    set({ images: form.images.filter((_, i) => i !== index) });

  const onSubmit = (e) => {
    e.preventDefault();
    save.mutate(toPayload(form));
  };

  if (isEdit && existing.isPending) {
    return (
      <div className="space-y-4">
        <div className="h-12 w-64 animate-pulse rounded-xl bg-white" />
        <div className="h-64 animate-pulse rounded-xl bg-white" />
        <div className="h-52 animate-pulse rounded-xl bg-white" />
      </div>
    );
  }
  if (isEdit && existing.isError) return <ErrorBox error={existing.error} />;

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* ================= TOP PAGE HEADER BAR ================= */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#495057]">
            {isEdit ? "Edit Product" : "Create New Product"}
          </h2>
          <p className="mt-0.5 text-xs sm:text-[13px] text-slate-400">
            Configure product details, pack sizes, pricing, and subscription eligibility.
          </p>
        </div>

        <Link
          to="/admin/products"
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-4 py-2 text-xs sm:text-[13px] font-semibold text-slate-600 shadow-2xs transition hover:border-[#405189] hover:text-[#405189]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to products</span>
        </Link>
      </div>

      <ErrorBox error={save.error} />

      {/* ================= 2-COLUMN VELZON FORM GRID ================= */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT MAIN COLUMN (8 cols) */}
        <div className="space-y-6 lg:col-span-8">
          {/* 1. Basic Information Card */}
          <section className="overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
            <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#405189]/10 text-[#405189]">
                <Package className="h-4 w-4" />
              </div>
              <h3 className="text-[15px] font-bold text-[#495057]">
                Basic Information
              </h3>
            </div>

            <div className="space-y-4 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Product Name">
                  <input
                    name="name"
                    value={form.name}
                    onChange={onText}
                    placeholder="e.g. Pure Farm Fresh Cow Milk"
                    className={inputClass}
                    required
                  />
                </Field>
                <Field
                  label="Slug (optional)"
                  hint="Used in product URL. Leave empty to auto-generate."
                >
                  <input
                    name="slug"
                    value={form.slug}
                    onChange={onText}
                    placeholder="pure-cow-milk"
                    className={inputClass}
                  />
                </Field>
              </div>

              <Field label="Description">
                <textarea
                  name="description"
                  value={form.description}
                  onChange={onText}
                  rows={4}
                  placeholder="Describe freshness, sourcing, nutrition, and quality..."
                  className={inputClass}
                />
              </Field>
            </div>
          </section>

          {/* 2. Product Images Card */}
          <section className="overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0AB39C]/12 text-[#0AB39C]">
                  <ImageIcon className="h-4 w-4" />
                </div>
                <h3 className="text-[15px] font-bold text-[#495057]">
                  Product Gallery
                </h3>
              </div>
              <span className="text-xs font-semibold text-slate-400">
                {form.images.length} / 8 images
              </span>
            </div>

            <div className="space-y-4 p-5">
              {form.images.length > 0 && (
                <div className="flex flex-wrap gap-3.5">
                  {form.images.map((img, i) => (
                    <div
                      key={`${img.url}-${i}`}
                      className="group relative rounded-xl border border-slate-200 bg-[#F3F6F9] p-1"
                    >
                      <img
                        src={img.url}
                        alt=""
                        className="h-24 w-24 rounded-lg object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#F06548] text-white shadow-sm transition hover:bg-[#d95338] cursor-pointer"
                        aria-label="Remove image"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      {i === 0 && (
                        <span className="absolute bottom-2 left-2 rounded bg-[#1F2A8C]/85 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          Main
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Styled Upload Dropzone */}
              <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-[#F9FAFC] px-4 py-6 text-center transition hover:border-[#405189]/50 hover:bg-[#F3F6F9]/60 cursor-pointer">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#405189]/10 text-[#405189]">
                  <UploadCloud className="h-5 w-5" />
                </div>
                <span className="mt-2 text-xs sm:text-sm font-semibold text-[#495057]">
                  {uploading ? "Uploading images..." : "Click to upload product photos"}
                </span>
                <span className="mt-1 text-xs text-slate-400">
                  JPG, PNG or WebP · Max 5 MB each · First image becomes cover
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={onFiles}
                  disabled={uploading}
                  className="hidden"
                />
              </label>

              {uploadError && (
                <p className="text-xs font-medium text-[#F06548]">
                  {getErrorMessage(uploadError)}
                </p>
              )}

              {/* Paste Image URL Input */}
              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Link2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Or paste an external image URL..."
                    className={`${inputClass} pl-9`}
                  />
                </div>
                <button
                  type="button"
                  onClick={addImageUrl}
                  className="rounded-md border border-slate-200 bg-[#F3F3F9] px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 transition hover:bg-slate-200/70 cursor-pointer"
                >
                  Add URL
                </button>
              </div>
            </div>
          </section>

          {/* 3. Variants Card */}
          <section className="overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#405189]/10 text-[#405189]">
                  <Layers className="h-4 w-4" />
                </div>
                <h3 className="text-[15px] font-bold text-[#495057]">
                  Variants (Sizes &amp; Pricing)
                </h3>
              </div>

              <button
                type="button"
                onClick={addVariant}
                className="inline-flex items-center gap-1 rounded-md bg-[#0AB39C]/12 px-3 py-1.5 text-xs font-bold text-[#0AB39C] transition hover:bg-[#0AB39C] hover:text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add variant</span>
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="flex items-start gap-2 rounded-lg bg-[#405189]/6 px-3.5 py-2.5 text-xs text-slate-600">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#405189]" />
                <p>
                  Saved variants cannot be deleted because orders and subscriptions reference them. Untick <b>Active</b> to hide one.
                </p>
              </div>

              <div className="space-y-3">
                {form.variants.map((v, i) => (
                  <div
                    key={v._id || `new-${i}`}
                    className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-[#F9FAFC] p-4 md:grid-cols-6"
                  >
                    <Field
                      label="Label"
                      hint="e.g. 500 ml"
                      className="col-span-2 md:col-span-1"
                    >
                      <input
                        value={v.label}
                        onChange={(e) => setVariant(i, { label: e.target.value })}
                        placeholder="1 L"
                        className={inputClass}
                        required
                      />
                    </Field>

                    <Field label="Unit">
                      <select
                        value={v.unit}
                        onChange={(e) => setVariant(i, { unit: e.target.value })}
                        className={inputClass}
                      >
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
                        onChange={(e) =>
                          setVariant(i, { compareAtPrice: e.target.value })
                        }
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

                    <div className="flex items-end justify-between gap-2 pb-2">
                      <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={v.isActive}
                          onChange={(e) =>
                            setVariant(i, { isActive: e.target.checked })
                          }
                          className="h-4 w-4 rounded border-slate-300 text-[#0AB39C] focus:ring-[#0AB39C]"
                        />
                        <span>Active</span>
                      </label>

                      {!v._id && form.variants.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVariant(i)}
                          className="inline-flex items-center gap-1 rounded p-1 text-xs font-semibold text-[#F06548] hover:bg-[#F06548]/10 cursor-pointer"
                          title="Remove variant"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* RIGHT SIDEBAR COLUMN (4 cols) */}
        <div className="space-y-6 lg:col-span-4">
          {/* 4. Visibility & Merchandising Card */}
          <section className="overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
            <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#405189]/10 text-[#405189]">
                <SlidersHorizontal className="h-4 w-4" />
              </div>
              <h3 className="text-[15px] font-bold text-[#495057]">
                Visibility &amp; Storage
              </h3>
            </div>

            <div className="space-y-4 p-5">
              <div className="space-y-3 rounded-xl border border-slate-200/70 bg-[#F9FAFC] p-4">
                <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={form.isActive}
                    onChange={onCheck}
                    className="h-4 w-4 rounded border-slate-300 text-[#0AB39C] focus:ring-[#0AB39C]"
                  />
                  <span>Active (visible in the shop)</span>
                </label>

                <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    name="isFeatured"
                    checked={form.isFeatured}
                    onChange={onCheck}
                    className="h-4 w-4 rounded border-slate-300 text-[#405189] focus:ring-[#405189]"
                  />
                  <span>Featured on the home page</span>
                </label>
              </div>

              <Field label="Shelf life (days)">
                <input
                  type="number"
                  name="shelfLifeDays"
                  min="0"
                  value={form.shelfLifeDays}
                  onChange={onText}
                  placeholder="e.g. 3"
                  className={inputClass}
                />
              </Field>

              <Field label="Storage info">
                <input
                  name="storageInfo"
                  value={form.storageInfo}
                  onChange={onText}
                  placeholder="Keep refrigerated at 4°C"
                  className={inputClass}
                />
              </Field>

              <Field label="Tags" hint="Separate tags with commas">
                <input
                  name="tags"
                  value={form.tags}
                  onChange={onText}
                  placeholder="milk, fresh, organic"
                  className={inputClass}
                />
              </Field>
            </div>
          </section>

          {/* 5. Subscription Settings Card */}
          <section className="overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
            <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0AB39C]/12 text-[#0AB39C]">
                <CalendarSync className="h-4 w-4" />
              </div>
              <h3 className="text-[15px] font-bold text-[#495057]">
                Monthly Subscription
              </h3>
            </div>

            <div className="space-y-4 p-5">
              <label className="flex items-start gap-2.5 rounded-xl border border-slate-200/70 bg-[#F9FAFC] p-4 text-sm font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  name="isSubscribable"
                  checked={form.isSubscribable}
                  onChange={onCheck}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0AB39C] focus:ring-[#0AB39C]"
                />
                <span>
                  Customers can subscribe to this product (monthly milk delivery)
                </span>
              </label>

              {form.isSubscribable && (
                <Field
                  label="Subscription discount (%)"
                  hint="Taken off the variant price for subscribers"
                >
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
            </div>
          </section>
        </div>
      </div>

      {/* ================= STICKY / BOTTOM ACTION FOOTER BAR ================= */}
      <div className="flex flex-wrap items-center justify-end gap-3 rounded-xl border border-slate-200/70 bg-white px-5 py-4 shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
        <Link
          to="/admin/products"
          className="rounded-md border border-slate-200 bg-white px-5 py-2.5 text-xs sm:text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={save.isPending || uploading}
          className="inline-flex items-center gap-2 rounded-md bg-[#0AB39C] px-6 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-[#099885] disabled:opacity-60 cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>
            {save.isPending
              ? "Saving..."
              : isEdit
              ? "Save changes"
              : "Create product"}
          </span>
        </button>
      </div>
    </form>
  );
};

export default ProductFormPage;