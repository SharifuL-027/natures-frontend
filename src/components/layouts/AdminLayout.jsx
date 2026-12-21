import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import {
  ShoppingBag,
  Truck,
  CalendarSync,
  FileText,
  Package,
  MapPin,
  Settings,
  Menu,
  X,
  Search,
  ExternalLink,
  LogOut,
  Milk,
  Newspaper,
} from "lucide-react";
import { useAuth } from "../../store/authStore";

const menuGroups = [
  {
    heading: "OPERATIONS",
    items: [
      { to: "/admin/orders", label: "Orders", Icon: ShoppingBag },
      { to: "/admin/deliveries", label: "Delivery list", Icon: Truck },
      { to: "/admin/subscriptions", label: "Subscriptions", Icon: CalendarSync },
      { to: "/admin/invoices", label: "Invoices", Icon: FileText },
    ],
  },
  {
    heading: "CATALOG & SETTINGS",
    items: [
      { to: "/admin/products", label: "Products", Icon: Package },
      { to: "/admin/blog", label: "Blog", Icon: Newspaper },
      { to: "/admin/zones", label: "Subscription zones", Icon: MapPin },
      { to: "/admin/settings", label: "Delivery charges", Icon: Settings },
    ],
  },
];

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [quickFilter, setQuickFilter] = useState("");
  const location = useLocation();

  // বর্তমান পেজের টাইটেল বের করার জন্য
  const allLinks = menuGroups.flatMap((g) => g.items);
  const currentPage =
    allLinks.find((l) => location.pathname.startsWith(l.to))?.label || "Dashboard";

  // সার্চ দিলে মেনু ফিল্টার হবে
  const filteredGroups = menuGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.label.toLowerCase().includes(quickFilter.toLowerCase())
      ),
    }))
    .filter((group) => group.items.length > 0);

  const userInitials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "AD";

  return (
    <div className="min-h-screen flex bg-[#F3F3F9] text-slate-800">
      {/* ================= MOBILE BACKDROP OVERLAY ================= */}
      {menuOpen && (
        <div
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-40 bg-[#101854]/50 backdrop-blur-[1px] lg:hidden"
        />
      )}

      {/* ================= VELZON DEEP NAVY LEFT SIDEBAR ================= */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#405189] text-white transition-all duration-300 ease-in-out lg:static ${
          menuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${sidebarCollapsed ? "lg:w-20" : "w-64"}`}
      >
        {/* Brand Logo Header */}
        <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
          <Link
            to="/admin/orders"
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#48AD3E] text-white shadow-sm">
              <Milk className="h-5 w-5" />
            </div>
            {!sidebarCollapsed && (
              <div className="leading-tight">
                <span className="block text-[17px] outfit-bold tracking-wide text-white">
                  NATURE&apos;S
                </span>
                <span className="block text-[10px] font-bold uppercase tracking-widest text-[#68D35E]">
                  Dairy Admin
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="rounded-lg p-1.5 text-white/70 hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Velzon-style Embedded Admin Profile Card */}
        {!sidebarCollapsed && (
          <div className="mx-4 mt-4 rounded-xl border border-white/10 bg-[#364574]/85 p-3.5 shadow-inner">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#48AD3E] to-[#2e8526] text-xs font-bold text-white shadow-sm">
                {userInitials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white">
                  {user?.name || "Admin User"}
                </p>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs text-white/75">
                  <span className="h-2 w-2 rounded-full bg-[#0AB39C] animate-pulse" />
                  <span>Online</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Sidebar Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          {filteredGroups.map((group) => (
            <div key={group.heading}>
              {!sidebarCollapsed && (
                <p className="px-3 mb-2.5 text-[11px] font-bold uppercase tracking-wider text-white/50">
                  {group.heading}
                </p>
              )}

              <div className="space-y-1">
                {group.items.map(({ to, label, Icon }) => (
                  <NavLink
                    key={to}
                    to={to}
                    onClick={() => setMenuOpen(false)}
                    title={sidebarCollapsed ? label : undefined}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-[13.5px] font-medium transition-all duration-200 ${
                        isActive
                          ? "bg-white/15 text-white font-semibold shadow-xs"
                          : "text-white/75 hover:bg-white/8 hover:text-white"
                      } ${sidebarCollapsed ? "justify-center px-2" : ""}`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                            isActive
                              ? "text-[#68D35E]"
                              : "text-white/65 group-hover:text-white"
                          }`}
                        />
                        {!sidebarCollapsed && (
                          <span className="truncate">{label}</span>
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Quick Shop Link inside Sidebar */}
        {!sidebarCollapsed && (
          <div className="border-t border-white/10 p-4">
            <Link
              to="/"
              className="flex items-center justify-center gap-2 rounded-lg bg-[#48AD3E] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#3d9634]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Visit Live Storefront</span>
            </Link>
          </div>
        )}
      </aside>

      {/* ================= MAIN CONTENT WRAPPER ================= */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top White Sticky Header (Matching Velzon Topbar) */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white px-4 sm:px-6 shadow-[0_1px_2px_rgba(56,65,74,0.05)]">
          {/* Left: Hamburger Toggle + Quick Search Bar */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer"
              aria-label="Toggle menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Desktop Collapse Toggle */}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="hidden h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#405189] lg:flex cursor-pointer"
              aria-label="Collapse sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Velzon-style Soft Search Input */}
            <div className="relative hidden sm:block w-64 md:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={quickFilter}
                onChange={(e) => setQuickFilter(e.target.value)}
                placeholder="Search menu..."
                className="w-full rounded-md bg-[#F3F3F9] py-2 pl-9 pr-3 text-xs sm:text-[13px] text-slate-700 placeholder:text-slate-400 outline-none transition focus:ring-2 focus:ring-[#405189]/20"
              />
            </div>
          </div>

          {/* Right: View Shop + User Badge + Log Out */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#0AB39C]/30 bg-[#0AB39C]/10 px-3 py-1.5 text-xs font-semibold text-[#0AB39C] transition hover:bg-[#0AB39C] hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>View shop</span>
            </Link>

            <div className="hidden md:flex items-center gap-2.5 border-l border-slate-200 pl-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#405189]/12 text-xs font-bold text-[#405189]">
                {userInitials}
              </div>
              <div className="leading-tight">
                <span className="block text-xs font-bold text-slate-700">
                  {user?.name || "Admin"}
                </span>
                <span className="block text-[10px] font-medium text-slate-400">
                  Store Manager
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#405189] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#32406e] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log out</span>
            </button>
          </div>
        </header>

        {/* Sub-header Breadcrumb Strip (Velzon Page Title Bar) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/60 bg-white/70 px-4 py-3 sm:px-6">
          <h1 className="text-sm font-bold uppercase tracking-wide text-[#495057]">
            {currentPage}
          </h1>
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span>Admin</span>
            <span>/</span>
            <span className="font-medium text-slate-600">{currentPage}</span>
          </div>
        </div>

        {/* Main Dynamic Page Outlet */}
        <main className="min-w-0 flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-360">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;