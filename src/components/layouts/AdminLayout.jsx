import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../store/authStore";

const links = [
  { to: "/admin/orders", label: "Orders" },
  { to: "/admin/deliveries", label: "Delivery list" },
  { to: "/admin/subscriptions", label: "Subscriptions" },
  { to: "/admin/invoices", label: "Invoices" },
  { to: "/admin/products", label: "Products" },
  { to: "/admin/zones", label: "Subscription zones" },
  { to: "/admin/settings", label: "Delivery charges" },
];

const linkClass = ({ isActive }) =>
  `block rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? "bg-green-700 text-white" : "text-slate-700 hover:bg-slate-100"
  }`;

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="sticky top-0 z-40 flex items-center justify-between border-b bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="text-xl md:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            ☰
          </button>
          <span className="font-bold text-green-800">NatureStock Admin</span>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/" className="text-slate-600 hover:text-slate-900">
            View shop
          </Link>
          <span className="hidden text-slate-500 sm:inline">{user?.name}</span>
          <button type="button" onClick={logout} className="rounded bg-slate-800 px-3 py-1 text-white">
            Log out
          </button>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col md:flex-row">
        <aside className={`${menuOpen ? "block" : "hidden"} shrink-0 border-b bg-white p-3 md:block md:w-56 md:border-b-0 md:border-r`}>
          <nav className="space-y-1">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClass} onClick={() => setMenuOpen(false)}>
                {l.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;