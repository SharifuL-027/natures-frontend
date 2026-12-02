export const formatPrice = (n) => `৳${Number(n || 0).toLocaleString("en-US")}`;

// "out_for_delivery" -> "Out for delivery"
export const label = (s = "") => {
  const t = s.replace(/_/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export const formatDateTime = (d) =>
  d
    ? new Date(d).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Asia/Dhaka",
      })
    : "-";