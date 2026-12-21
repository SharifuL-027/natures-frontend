import api from "./axios";

// Every function returns the response body (JSON)
const data = (promise) => promise.then((res) => res.data);

export const adminProductApi = {
  // params: { q, isActive: "true" | "false", page, limit }
  list: (params) => data(api.get("/products/admin/all", { params })),
  get: (id) => data(api.get(`/products/admin/${id}`)),
  create: (body) => data(api.post("/products", body)),
  update: (id, body) => data(api.put(`/products/${id}`, body)),
  deactivate: (id) => data(api.delete(`/products/${id}`)), // soft delete: sets isActive = false
};

export const adminZoneApi = {
  list: () => data(api.get("/zones/admin/all")),
  create: (body) => data(api.post("/zones", body)),
  update: (id, body) => data(api.put(`/zones/${id}`, body)),
  remove: (id) => data(api.delete(`/zones/${id}`)),
};

export const uploadApi = {
  // Returns { images: [{ url, publicId }] }. Needs the Cloudinary keys in the backend .env
  images: (files, folder = "products") => {
    const formData = new FormData();
    files.forEach((file) => formData.append("images", file)); // field name must be "images"
    // Do not set Content-Type by hand: the browser adds the multipart boundary
    return data(api.post(`/uploads?folder=${folder}`, formData));
  },
  remove: (publicId) => data(api.delete("/uploads", { data: { publicId } })),
};

export const adminOrderApi = {
  // params: { status, q, page, limit }
  list: (params) => data(api.get("/orders/admin/all", { params })),
  // body: { status, note? }
  updateStatus: (id, body) => data(api.patch(`/orders/admin/${id}/status`, body)),
};

export const adminSubscriptionApi = {
  // params: { status, q, page, limit }
  list: (params) => data(api.get("/subscriptions/admin/all", { params })),
  // params: { date: "YYYY-MM-DD", zone, slot }. No date = tomorrow
  deliveries: (params) => data(api.get("/subscriptions/admin/deliveries", { params })),
};

export const adminInvoiceApi = {
  // params: { status, month: "YYYY-MM", page, limit }
  list: (params) => data(api.get("/invoices/admin/all", { params })),
  // body: { method: "cash"|"bkash"|"nagad"|"manual", transactionId? }
  markPaid: (id, body) => data(api.patch(`/invoices/admin/${id}/mark-paid`, body)),
  // body: { month? }. No month = next month
  generate: (body) => data(api.post("/invoices/admin/generate", body)),
};

export const adminSettingsApi = {
  // body: { insideDhakaCharge, outsideDhakaCharge, freeDeliveryAbove }
  updateShipping: (body) => data(api.put("/settings/shipping", body)),
};

export const adminBlogApi = {
  // params: { q, status: "published" | "draft", page, limit }
  list: (params) => data(api.get("/blog/admin/all", { params })),
  get: (id) => data(api.get(`/blog/admin/${id}`)),
  create: (body) => data(api.post("/blog", body)),
  update: (id, body) => data(api.put(`/blog/${id}`, body)),
  remove: (id) => data(api.delete(`/blog/${id}`)),
};