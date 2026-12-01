import api from "./axios";

// Shob function response er data (JSON body) return kore
const data = (promise) => promise.then((res) => res.data);

export const authApi = {
  register: (body) => data(api.post("/auth/register", body)), // { name, phone, email?, password }
  login: (identifier, password) => data(api.post("/auth/login", { identifier, password })),
  logout: () => data(api.post("/auth/logout")),
  me: () => data(api.get("/auth/me")),
};

export const userApi = {
  updateMe: (body) => data(api.put("/users/me", body)),
  changePassword: (currentPassword, newPassword) =>
    data(api.put("/users/me/password", { currentPassword, newPassword })),
  addresses: () => data(api.get("/users/me/addresses")),
  addAddress: (body) => data(api.post("/users/me/addresses", body)),
  updateAddress: (id, body) => data(api.put(`/users/me/addresses/${id}`, body)),
  setDefaultAddress: (id) => data(api.patch(`/users/me/addresses/${id}/default`)),
  deleteAddress: (id) => data(api.delete(`/users/me/addresses/${id}`)),
};

export const catalogApi = {
  categories: () => data(api.get("/categories")),
  // params: { category: "milk", q, subscribable: true, featured: true, minPrice, maxPrice, sort, page, limit }
  products: (params) => data(api.get("/products", { params })),
  product: (slug) => data(api.get(`/products/${slug}`)),
};

export const zoneApi = {
  list: () => data(api.get("/zones")),
  check: (area) => data(api.get("/zones/check", { params: { area } })),
};

export const cartApi = {
  get: () => data(api.get("/cart")),
  add: (productId, variantId, quantity = 1) =>
    data(api.post("/cart/items", { productId, variantId, quantity })),
  update: (itemId, quantity) => data(api.put(`/cart/items/${itemId}`, { quantity })),
  remove: (itemId) => data(api.delete(`/cart/items/${itemId}`)),
  clear: () => data(api.delete("/cart")),
};

export const orderApi = {
  create: (addressId, extra = {}) => data(api.post("/orders", { addressId, ...extra })), // { note, preferredDeliveryDate }
  mine: (params) => data(api.get("/orders/my", { params })),
  get: (id) => data(api.get(`/orders/${id}`)),
  cancel: (id, reason) => data(api.patch(`/orders/${id}/cancel`, { reason })),
};

export const subscriptionApi = {
  // { productId, variantId, quantity, frequency, daysOfWeek, slot, startDate: "2026-12-05", endDate?, addressId }
  create: (body) => data(api.post("/subscriptions", body)),
  mine: () => data(api.get("/subscriptions/my")),
  get: (id) => data(api.get(`/subscriptions/${id}`)),
  pause: (id, from, to) => data(api.post(`/subscriptions/${id}/pause`, { from, to })),
  resume: (id) => data(api.post(`/subscriptions/${id}/resume`)),
  skip: (id, date) => data(api.post(`/subscriptions/${id}/skip`, { date })),
  unskip: (id, date) => data(api.post(`/subscriptions/${id}/unskip`, { date })),
  cancel: (id, reason) => data(api.post(`/subscriptions/${id}/cancel`, { reason })),
};

export const invoiceApi = {
  mine: (params) => data(api.get("/invoices/my", { params })),
  get: (id) => data(api.get(`/invoices/${id}`)),
};

// Admin API (product/order/invoice management) admin panel banate gele add hobe.