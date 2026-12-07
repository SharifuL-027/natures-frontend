// Helpers for guest orders. A guest has no account, so the orders they place
// on this browser are remembered in localStorage (order number + phone).

const KEY = "naturestock-guest-orders";
const MAX_SAVED = 10;

// Turns "+880 1711-111111", "8801711111111", "01711 111 111" etc. into "01711111111"
export const normalizePhone = (input) => {
  const digits = String(input || "").replace(/\D/g, "");
  if (digits.startsWith("880")) {
    const rest = digits.slice(3).replace(/^0+/, "");
    return `0${rest}`;
  }
  return digits;
};

// Bangladesh mobile number: 01 + operator digit (3-9) + 8 digits
export const isValidBdPhone = (phone) => /^01[3-9]\d{8}$/.test(phone);

export const getGuestOrders = () => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

const write = (list) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX_SAVED)));
  } catch {
    // Storage can be blocked (private mode). Tracking by order number still works.
  }
};

// Newest first, no duplicates
export const saveGuestOrder = (orderNumber, phone) => {
  if (!orderNumber || !phone) return;
  const rest = getGuestOrders().filter((o) => o.orderNumber !== orderNumber);
  write([{ orderNumber, phone }, ...rest]);
};

export const removeGuestOrder = (orderNumber) => {
  write(getGuestOrders().filter((o) => o.orderNumber !== orderNumber));
};