import api from "./axios";

// Every function returns the response body (JSON)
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
  // params: { q, subscribable: true, featured: true, minPrice, maxPrice, sort, page, limit }
  products: (params) => data(api.get("/products", { params })),
  product: (slug) => data(api.get(`/products/${slug}`)),
};

export const settingsApi = {
  // { shipping: { insideDhakaCharge, outsideDhakaCharge, freeDeliveryAbove }, districts: [...] }
  shipping: () => data(api.get("/settings/shipping")),
};

// Zones are for the milk subscription only. Normal orders go all over Bangladesh (see settingsApi).
export const zoneApi = {
  list: () => data(api.get("/zones")),
  check: (area) => data(api.get("/zones/check", { params: { area } })),
};

export const cartApi = {
  // The cart itself lives in the browser (store/cartStore.js). This returns live prices and stock for it.
  // items: [{ productId, variantId, quantity }]  (no login needed)
  preview: (items) => data(api.post("/cart/preview", { items })),
  get: () => data(api.get("/cart")),
  add: (productId, variantId, quantity = 1) =>
    data(api.post("/cart/items", { productId, variantId, quantity })),
  update: (itemId, quantity) => data(api.put(`/cart/items/${itemId}`, { quantity })),
  remove: (itemId) => data(api.delete(`/cart/items/${itemId}`)),
  clear: () => data(api.delete("/cart")),
};

export const orderApi = {
  // body: { items: [{ productId, variantId, quantity }], shipping: { fullName, phone, district, area, addressLine, landmark? }, note? }
  // Works for guests too. A logged-in user's order is linked to the account.
  checkout: (body) => data(api.post("/orders/checkout", body)),
  // Guests track an order with order number + the phone number used at checkout
  track: (orderNumber, phone) => data(api.post("/orders/track", { orderNumber, phone })),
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

export const blogApi = {
  // params: { q, page, limit }
  list: (params) => data(api.get("/blog", { params })),
  get: (slug) => data(api.get(`/blog/${slug}`)), // { post, related }
};

// Admin APIs (products, orders, invoices) will be added when the admin panel is built.