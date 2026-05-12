import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X, Moon, Sun, ShoppingCart, LogOut, LayoutDashboard, User as UserIcon } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useCart } from "@/hooks/useCart";
import logo from "@/assets/logo.png";

const links = [
  { to: "/", label: "Nyumbani" },
  { to: "/bidhaa", label: "Bidhaa" },
  { to: "/kuhusu", label: "Kuhusu" },
  { to: "/wasiliana", label: "Wasiliana" },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dark, setDark] = useState(false);
  const { location } = useRouterState();
  const { user, isStaff, signOut } = useAuth();
  const { count } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark") { document.documentElement.classList.add("dark"); setDark(true); }
  }, []);

  useEffect(() => { setOpen(false); }, [location.pathname]);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-smooth ${
        scrolled ? "bg-background/85 backdrop-blur-xl border-b border-border shadow-soft" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="relative">
            <img src={logo} alt="El-Shadai" className="h-10 w-10 transition-smooth group-hover:scale-110" />
            <div className="absolute inset-0 bg-gradient-brand opacity-0 group-hover:opacity-30 blur-xl transition-smooth" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg font-extrabold tracking-tight">
              El-Shadai<span className="text-gradient-brand">Spear</span>Parts
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">Duka la Spea za Pikipiki</div>
          </div>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.to}>
              <Link
                to={l.to}
                className="relative rounded-full px-4 py-2 text-sm font-medium text-foreground/80 transition-smooth hover:text-foreground"
                activeProps={{ className: "text-foreground bg-accent" }}
                activeOptions={{ exact: l.to === "/" }}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <button onClick={toggleTheme} aria-label="Badili theme"
            className="rounded-full p-2.5 hover:bg-accent transition-smooth">
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link to="/cart" className="relative rounded-full p-2.5 hover:bg-accent transition-smooth" aria-label="Cart">
            <ShoppingCart className="h-4 w-4" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-brand px-1 text-[10px] font-bold text-primary-foreground shadow-glow">{count}</span>
            )}
          </Link>
          {user ? (
            <>
              {isStaff && (
                <Link to="/dashibodi" className="rounded-full p-2.5 hover:bg-accent transition-smooth" aria-label="Dashibodi">
                  <LayoutDashboard className="h-4 w-4" />
                </Link>
              )}
              <Link to="/profile" className="rounded-full p-2.5 hover:bg-accent transition-smooth" aria-label="Wasifu" title="Wasifu wangu">
                <UserIcon className="h-4 w-4" />
              </Link>
              <button onClick={signOut} aria-label="Toka"
                className="rounded-full p-2.5 hover:bg-accent transition-smooth" title="Toka">
                <LogOut className="h-4 w-4" />
              </button>
              <div className="hidden lg:flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-xs font-semibold">
                {user.email?.split("@")[0]}
              </div>
            </>
          ) : (
            <Link
              to="/ingia"
              className="rounded-full bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow hover:scale-105 transition-smooth"
            >
              Ingia
            </Link>
          )}
        </div>

        <button
          className="md:hidden rounded-full p-2.5 hover:bg-accent transition-smooth"
          onClick={() => setOpen((o) => !o)}
          aria-label="Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-xl">
          <ul className="flex flex-col p-4">
            {links.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="block rounded-lg px-4 py-3 font-medium hover:bg-accent transition-smooth">
                  {l.label}
                </Link>
              </li>
            ))}
            <li className="mt-2 flex gap-2">
              <button onClick={toggleTheme} className="flex-1 rounded-lg border border-border px-4 py-3 text-sm">
                {dark ? "Mwanga" : "Giza"}
              </button>
              <Link to="/ingia" className="flex-1 rounded-lg bg-gradient-brand px-4 py-3 text-center text-sm font-semibold text-primary-foreground">
                Ingia
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
