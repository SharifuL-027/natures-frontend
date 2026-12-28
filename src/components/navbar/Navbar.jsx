import { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  Mail,
  MapPin,
  Phone,
  Search,
  User,
  ShoppingCart,
  ChevronRight,
  ChevronDown,
  Menu,
  X,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../../store/authStore";
import { useCart, selectCartCount } from "../../store/cartStore";

const socials = [
  
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61596770975871",
    size: "w-3.5 h-3.5",
    d: "M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z",
  },
];

const navItems = [
  { name: "Home", path: "/", hasChevron: true },
  { name: "About us", path: "/about", hasChevron: true },
  {
    name: "Products",
    path: "/products",
    hasChevron: true,
    subMenu: [
      { name: "All Products", path: "/products" },
      { name: "Milk Subscription", path: "/subscribe" },
    ],
  },
  { name: "Blog", path: "/blog", hasChevron: true },
  { name: "Contacts", path: "/contacts", hasChevron: false },
];

const Navbar = () => {
  const cartCount = useCart(selectCartCount);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [expandedSubMenu, setExpandedSubMenu] = useState(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // ফুল-পেজ মেনু খোলা থাকলে বডি স্ক্রল বন্ধ রাখা
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const onSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setIsSearchOpen(false);
    setIsMobileMenuOpen(false);
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  };

  const onLogout = async () => {
    setIsMobileMenuOpen(false);
    await logout();
    navigate("/");
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    setExpandedSubMenu(null);
  };

  return (
    <>
      {/* ================= TOP INFO BAR (scrolls out of view naturally) ================= */}
      <div className="w-full bg-[#1F2A8C] text-white text-[11px] sm:text-[13px] py-2 sm:py-2.5 px-3.5 sm:px-6 lg:px-10">
        <div className="max-w-360 mx-auto flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-3 sm:gap-6 lg:gap-7 min-w-0">
            <a
              href="mailto:support@naturesdairy.com"
              className="flex items-center gap-1.5 sm:gap-2 min-w-0 hover:text-[#68D35E] transition-colors"
            >
              <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#48AD3E] shrink-0" />
              <span className="truncate">support@naturesdairy.com</span>
            </a>

            <div className="hidden lg:flex items-center gap-2 whitespace-nowrap">
              <MapPin className="w-4 h-4 text-[#48AD3E] shrink-0" />
              <span>Ground Floor, Era Tower, 147/D Green Rd, Dhaka-1215, Bangladesh</span>
            </div>

            <a
              href="tel:+8801332544429"
              className="hidden sm:flex items-center gap-2 whitespace-nowrap hover:text-[#68D35E] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#48AD3E] shrink-0" />
              <span>+8801332-544429</span>
            </a>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <span className="hidden sm:inline font-medium text-white/95 whitespace-nowrap">
              Follow us
            </span>
            <span className="hidden sm:inline-block w-4 h-px bg-white/60"></span>
            <div className="flex items-center gap-2.5 sm:gap-3 text-[#48AD3E]">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="hover:text-white transition-colors"
                >
                  <svg className={`${s.size} fill-current`} viewBox="0 0 24 24">
                    <path d={s.d} />
                  </svg>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ================= MAIN STICKY WHITE NAVBAR ================= */}
      <header className="w-full sticky top-0 z-50 bg-white border-b border-emerald-100/80 shadow-sm">
        <nav className="max-w-360 mx-auto px-4 sm:px-6 lg:px-10 h-20 sm:h-24 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center group">
            <img
              src="https://res.cloudinary.com/kpuio2i4/image/upload/v1795672744/PNG_01_s1fvuu.png"
              alt="Natures Live Stock"
              className="h-14 md:h-20 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
            />
          </Link>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-8">
            {navItems.map((item) => (
              <div key={item.name} className="relative group py-2">
                <NavLink
                  to={item.path}
                  end={item.path === "/"}
                  className={({ isActive }) =>
                    `flex items-center gap-1 text-[15px] font-bold transition-colors ${
                      isActive
                        ? "text-[#48AD3E]"
                        : "text-[#1F2A8C] hover:text-[#48AD3E]"
                    }`
                  }
                >
                  <span>{item.name}</span>
                  {item.hasChevron && (
                    <ChevronRight className="w-3.5 h-3.5 text-[#48AD3E] stroke-[2.5] transition-transform duration-200 group-hover:rotate-90" />
                  )}
                </NavLink>

                {item.subMenu && (
                  <div className="absolute left-0 top-full pt-2 w-52 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                    <div className="bg-white rounded-lg shadow-lg border border-emerald-100 py-2">
                      {item.subMenu.map((sub) => (
                        <Link
                          key={sub.name}
                          to={sub.path}
                          className="block px-4 py-2.5 text-sm font-semibold text-[#1F2A8C] hover:bg-emerald-50/70 hover:text-[#48AD3E] transition-colors"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Right: search, account, cart, mobile menu trigger */}
          <div className="flex items-center gap-3.5 sm:gap-5">
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              aria-label="Search products"
              className="flex items-center justify-center w-10 h-10 rounded-full text-[#1F2A8C] hover:bg-[#F7F4EB] hover:text-[#48AD3E] transition-colors cursor-pointer"
            >
              <Search className="w-5 h-5 stroke-[2.2]" />
            </button>

            {/* Desktop Account Links */}
            {user ? (
              <div className="hidden sm:flex items-center gap-4 text-sm font-bold">
                {user.role === "admin" && (
                  <Link to="/admin" className="text-[#48AD3E] hover:underline">
                    Admin
                  </Link>
                )}
                <Link
                  to="/account"
                  className="text-[#1F2A8C] hover:text-[#48AD3E] transition-colors"
                >
                  My account
                </Link>
                <span className="text-[#1F2A8C]">
                  Hi, {user.name?.split(" ")[0]}
                </span>
                <button
                  onClick={onLogout}
                  className="text-[#1F2A8C] hover:text-[#48AD3E] transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <>
                {/* Guests only: track an order without logging in */}
                <Link
                  to="/track-order"
                  className="hidden sm:inline text-sm font-bold text-[#1F2A8C] hover:text-[#48AD3E] transition-colors"
                >
                  Track order
                </Link>
                <Link
                  to="/login"
                  aria-label="Login"
                  className="flex items-center justify-center w-10 h-10 rounded-full text-[#1F2A8C] hover:bg-[#F7F4EB] hover:text-[#48AD3E] transition-colors"
                >
                  <User className="w-5 h-5 stroke-[2.2]" />
                </Link>
              </>
            )}

            {/* Upgraded Cart Icon Button with Floating Counter Badge */}
            <Link
              to="/cart"
              aria-label="Shopping Cart"
              className="relative flex items-center justify-center w-10 h-10 rounded-full bg-[#F7F4EB] text-[#1F2A8C] hover:bg-[#48AD3E] hover:text-white transition-all duration-200 group shadow-2xs"
            >
              <ShoppingCart className="w-[19px] h-[19px] stroke-[2.2] transition-transform duration-200 group-hover:scale-105" />
              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#48AD3E] group-hover:bg-[#1F2A8C] text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white transition-colors">
                {cartCount}
              </span>
            </Link>

            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open Full Menu"
              className="lg:hidden flex items-center justify-center w-10 h-10 rounded-full bg-[#F7F4EB] text-[#1F2A8C] hover:bg-[#48AD3E] hover:text-white transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5 stroke-[2.2]" />
            </button>
          </div>
        </nav>

        {/* Desktop / Quick Search bar */}
        {isSearchOpen && (
          <div className="border-t border-emerald-100 bg-emerald-50/40 px-4 sm:px-8 lg:px-12 py-3">
            <form
              onSubmit={onSearch}
              className="max-w-3xl mx-auto flex items-center gap-2"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search fresh milk, desi ghee, yogurt, paneer..."
                className="w-full px-4 py-2 rounded-lg border border-emerald-200 bg-white text-sm text-[#1F2A8C] focus:outline-none focus:border-[#48AD3E]"
                autoFocus
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#48AD3E] text-white text-sm font-semibold hover:bg-[#3d9634] transition-colors cursor-pointer"
              >
                Search
              </button>
            </form>
          </div>
        )}
      </header>

      {/* ================= FULL-PAGE MOBILE MENU OVERLAY ================= */}
      <div
        className={`fixed inset-0 z-100 lg:hidden flex flex-col bg-[#F7F4EB] transition-all duration-300 ease-in-out ${
          isMobileMenuOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-4 pointer-events-none"
        }`}
      >
        {/* Top Header Inside Full-Page Menu */}
        <div className="flex items-center justify-between px-5 h-20 bg-white border-b border-emerald-100 shrink-0">
          <Link to="/" onClick={closeMobileMenu} className="flex items-center">
            <img
              src="https://res.cloudinary.com/kpuio2i4/image/upload/v1795672744/PNG_01_s1fvuu.png"
              alt="Nature's Dairy"
              className="h-13 w-auto object-contain"
            />
          </Link>

          <button
            onClick={closeMobileMenu}
            aria-label="Close Menu"
            className="flex items-center justify-center w-10 h-10 rounded-full bg-[#1F2A8C] text-white hover:bg-[#48AD3E] transition-colors cursor-pointer shadow-sm"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Scrollable Middle Navigation Area */}
        <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
          {/* Embedded Search Input */}
          <form onSubmit={onSearch} className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fresh milk & dairy..."
              className="w-full rounded-full border border-emerald-200 bg-white pl-5 pr-12 py-3 text-sm text-[#1F2A8C] placeholder:text-slate-400 shadow-2xs focus:outline-none focus:border-[#48AD3E]"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#48AD3E] text-white flex items-center justify-center cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Primary Navigation Links */}
          <div className="bg-white rounded-2xl border border-emerald-100/80 divide-y divide-slate-100 shadow-2xs overflow-hidden">
            {navItems.map((item) => {
              const hasSub = Boolean(item.subMenu?.length);
              const isExpanded = expandedSubMenu === item.name;

              return (
                <div key={item.name}>
                  {hasSub ? (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSubMenu(isExpanded ? null : item.name)
                        }
                        className="w-full flex items-center justify-between px-5 py-4 text-left text-[17px] font-bold text-[#1F2A8C] hover:bg-emerald-50/50 transition-colors cursor-pointer"
                      >
                        <span>{item.name}</span>
                        <ChevronDown
                          className={`w-5 h-5 text-[#48AD3E] transition-transform duration-200 ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      {isExpanded && (
                        <div className="bg-[#F7F4EB]/60 px-5 py-2.5 space-y-1 border-t border-slate-100">
                          {item.subMenu.map((sub) => (
                            <NavLink
                              key={sub.name}
                              to={sub.path}
                              onClick={closeMobileMenu}
                              className={({ isActive }) =>
                                `flex items-center gap-2 py-2.5 px-3 rounded-xl text-[15px] font-semibold transition-colors ${
                                  isActive
                                    ? "bg-[#48AD3E] text-white"
                                    : "text-[#1F2A8C] hover:bg-white"
                                }`
                              }
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-current" />
                              <span>{sub.name}</span>
                            </NavLink>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <NavLink
                      to={item.path}
                      end={item.path === "/"}
                      onClick={closeMobileMenu}
                      className={({ isActive }) =>
                        `flex items-center justify-between px-5 py-4 text-[17px] font-bold transition-colors ${
                          isActive
                            ? "bg-[#48AD3E]/10 text-[#48AD3E]"
                            : "text-[#1F2A8C] hover:bg-emerald-50/50"
                        }`
                      }
                    >
                      <span>{item.name}</span>
                      <ChevronRight className="w-4 h-4 text-[#48AD3E]" />
                    </NavLink>
                  )}
                </div>
              );
            })}
          </div>

          {/* User Account / Auth Action Card */}
          <div className="bg-white rounded-2xl border border-emerald-100/80 p-4 shadow-2xs space-y-3">
            {user ? (
              <>
                <div className="flex items-center gap-3 pb-2 border-b border-slate-100">
                  <div className="w-10 h-10 rounded-full bg-[#1F2A8C] text-white flex items-center justify-center font-bold text-sm">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#1F2A8C]">
                      {user.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {user.email || user.phone}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {user.role === "admin" && (
                    <Link
                      to="/admin"
                      onClick={closeMobileMenu}
                      className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#48AD3E]/15 text-[#48AD3E] text-sm font-bold"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Admin Panel</span>
                    </Link>
                  )}

                  <Link
                    to="/account"
                    onClick={closeMobileMenu}
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#1F2A8C] text-white text-sm font-bold"
                  >
                    <User className="w-4 h-4" />
                    <span>My Account</span>
                  </Link>

                  <button
                    type="button"
                    onClick={onLogout}
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-red-200 bg-red-50 text-red-600 text-sm font-bold cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#1F2A8C]">
                      Welcome to Nature&apos;s Dairy
                    </p>
                    <p className="text-xs text-slate-500">
                      Sign in to manage orders &amp; milk subscriptions
                    </p>
                  </div>
                  <Link
                    to="/login"
                    onClick={closeMobileMenu}
                    className="shrink-0 px-5 py-2.5 rounded-full bg-[#48AD3E] text-white text-sm font-bold shadow-sm"
                  >
                    Login
                  </Link>
                </div>

                {/* Guests only: track an order without logging in */}
                <Link
                  to="/track-order"
                  onClick={closeMobileMenu}
                  className="flex items-center justify-center w-full py-2.5 rounded-xl border border-emerald-200 text-[#1F2A8C] text-sm font-bold"
                >
                  Track order
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Bottom Contact & Social Bar */}
        <div className="bg-[#1F2A8C] text-white px-5 py-4 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <a
              href="tel:+8801332544429"
              className="flex items-center gap-1.5 text-white/90 hover:text-[#68D35E]"
            >
              <Phone className="w-3.5 h-3.5 text-[#48AD3E]" />
              <span>+8801332-544429</span>
            </a>

            <div className="flex items-center gap-3 text-[#48AD3E]">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="hover:text-white transition-colors"
                >
                  <svg className={`${s.size} fill-current`} viewBox="0 0 24 24">
                    <path d={s.d} />
                  </svg>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;