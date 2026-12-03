import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../store/authStore";

const links = [
  { to: "/account/subscriptions", label: "Subscriptions" },
  { to: "/account/invoices", label: "Invoices" },
  { to: "/account/orders", label: "Orders" },
  { to: "/account/addresses", label: "Addresses" },
  { to: "/account/profile", label: "Profile" },
];

const linkClass = ({ isActive }) =>
  `whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition ${
    isActive ? "bg-[#48AD3E] text-white" : "text-[#1F2A8C] hover:bg-emerald-50"
  }`;

const AccountLayout = () => {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-[#1F2A8C]">My account</h1>
      <p className="mt-1 text-slate-600">Hi {user?.name?.split(" ")[0]}, manage your milk subscription and orders here.</p>

      <nav className="mt-6 flex gap-2 overflow-x-auto border-b border-emerald-100 pb-3">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} className={linkClass}>
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-6">
        <Outlet />
      </div>
    </div>
  );
};

export default AccountLayout;