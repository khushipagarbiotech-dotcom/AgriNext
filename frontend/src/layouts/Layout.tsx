
import { Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Logo } from "../components/Brand";
import { navGroups } from "../data/nav";
import { useTheme } from "../utils/storage";
import { useAuth } from "../auth/AuthContext";
import Footer from "./Footer";

const publicRoutes = new Set([
  "/", "/biotechnology", "/bioinformatics", "/agriculture",
  "/tools", "/databases", "/research", "/about", "/team", "/contact",
]);

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  const dark = document.documentElement.classList.contains("dark");

  const visibleGroups = navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => isAuthenticated || publicRoutes.has(item.to)
      ),
    }))
    .filter((group) => group.items.length > 0);

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const nav = (
    <nav aria-label="Main" className="flex h-full flex-col gap-6 overflow-y-auto p-4">
      <Link to="/" className="flex items-center gap-3 px-2 py-1">
        <Logo />
        <span className="font-display text-xl font-extrabold text-white">OmicsDB</span>
      </Link>

      {visibleGroups.map((g) => (
        <div key={g.title}>
          <div className="px-2 pb-1 text-xs font-semibold text-emerald-400/80">
            {g.title}
          </div>
          <ul className="space-y-0.5">
            {g.items.map((i) => (
              <li key={i.to}>
                <NavLink
                  to={i.to}
                  end={i.to === "/"}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-1.5 text-sm transition-colors ${
                      isActive
                        ? "bg-emerald-500/20 font-semibold text-white"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                    }`
                  }
                >
                  {i.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[60] focus:rounded focus:bg-white focus:p-2 focus:text-black"
      >
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-navy-900 lg:block">
        {nav}
      </aside>

      {open && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <button
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] bg-navy-900">
            {nav}
          </aside>
        </div>
      )}

      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-surface/90 px-4 py-2.5 backdrop-blur sm:px-8">
        <button
          className="btn-ghost lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>

        <Link to="/" className="font-display text-lg font-extrabold lg:hidden">
          OmicsDB
        </Link>

        <div className="hidden text-sm text-mute lg:block">
          Integrated Omics & Bioinformatics Research Platform · Bioinformatics · Agriculture
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <>
              <span className="hidden max-w-36 truncate text-sm sm:inline">
                {user?.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-line px-3 py-2 text-sm font-medium hover:bg-surface"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg border border-line px-3 py-2 text-sm font-medium hover:bg-surface"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        <button
          className="btn-ghost"
          aria-label="Toggle light and dark theme"
          onClick={() => setTheme(dark ? "light" : "dark")}
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
          <span className="sr-only">{theme}</span>
        </button>
      </div>

      <main id="main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
