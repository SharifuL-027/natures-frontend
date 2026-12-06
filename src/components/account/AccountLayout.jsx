import { Link, NavLink, Outlet } from "react-router-dom";
import {
  ArrowLeft,
  CalendarSync,
  FileText,
  ShoppingBag,
  MapPin,
  User,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../store/authStore";

const links = [
  { to: "/account/subscriptions", label: "Subscriptions", icon: CalendarSync },
  { to: "/account/invoices", label: "Invoices", icon: FileText },
  { to: "/account/orders", label: "Orders", icon: ShoppingBag },
  { to: "/account/addresses", label: "Addresses", icon: MapPin },
  { to: "/account/profile", label: "Profile", icon: User },
];

const linkClass = ({ isActive }) =>
  `inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold transition-all duration-200 ${
    isActive
      ? "bg-[#48AD3E] text-white shadow-sm shadow-[#48AD3E]/25"
      : "text-[#1F2A8C] hover:bg-[#F7F4EB] hover:text-[#48AD3E]"
  }`;

const AccountLayout = () => {
  const { user } = useAuth();
  const firstName = user?.name?.split(" ")[0];
  const initial = user?.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="min-h-screen bg-[#F7F4EB]/75 py-8 sm:py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* ================= TOP HEADER BANNER CARD ================= */}
        <div className="relative overflow-hidden rounded-3xl border border-emerald-100/90 bg-white p-6 sm:p-8 shadow-[0_8px_30px_rgba(31,42,140,0.04)]">
          {/* Subtle Decorative Brand Glows */}
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#48AD3E]/8 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-14 left-1/3 h-40 w-40 rounded-full bg-[#1F2A8C]/6 blur-2xl" />

          <div className="relative z-10">
            {/* Back to the main website */}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F4EB] px-3.5 py-1.5 text-xs sm:text-sm outfit-bold text-[#1F2A8C] transition-colors hover:bg-[#48AD3E] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 stroke-[2.4]" />
              <span>Back to website</span>
            </Link>

            {/* User Greeting Row */}
            <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#1F2A8C] text-xl outfit-bold text-white shadow-md shadow-[#1F2A8C]/15 ring-4 ring-[#F7F4EB]">
                  {initial}
                </div>

                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#48AD3E]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Member Dashboard</span>
                  </div>
                  <h1 className="mt-0.5 text-2xl sm:text-3xl outfit-bold text-[#1F2A8C]">
                    My account
                  </h1>
                  <p className="mt-0.5 text-sm sm:text-[15px] text-slate-600 dm-medium">
                    Hi {firstName}, manage your milk subscription and orders here.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= PILL NAVIGATION BAR ================= */}
        <nav className="mt-5 flex items-center gap-2 overflow-x-auto rounded-2xl border border-emerald-100/90 bg-white p-2 shadow-2xs">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={linkClass}>
              <Icon className="h-4 w-4 shrink-0 stroke-[2.2]" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* ================= SUB-ROUTE CONTENT AREA ================= */}
        <div className="mt-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AccountLayout;