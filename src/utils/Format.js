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

// Date-only values (start date, skipped days, due date) are stored as UTC midnight of the Dhaka date.
// Show them in UTC so the day never shifts.
export const formatDay = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }) : "-";

// Today (+ offset days) as YYYY-MM-DD in Dhaka time. Used for <input type="date">
export const dhakaDate = (offsetDays = 0) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date(Date.now() + offsetDays * 86400000));

// Current hour in Dhaka (0-23)
export const dhakaHour = () =>
  Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", hour: "2-digit", hour12: false }).format(new Date())) % 24;

export const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");