import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowRight, Menu, X } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import BrandLogo from "./BrandLogo";
import ThemeToggle from "./ThemeToggle";

function Navbar() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive
        ? "text-cobalt-700 dark:text-cobalt-300 font-semibold"
        : "text-ink-secondary hover:text-ink"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-canvas/90 backdrop-blur-md border-b border-line">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" aria-label="SkillSwap Home" className="shrink-0">
          <BrandLogo size="md" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Primary navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/how-it-works" className={navLinkClass}>
            How It Works
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <ThemeToggle />
          {user ? (
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-cobalt-800 dark:hover:bg-cobalt-600 transition"
            >
              Open Workspace
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-ink-secondary hover:text-ink hover:bg-surface-muted transition"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-cobalt-800 dark:hover:bg-cobalt-600 transition"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Actions */}
        <div className="md:hidden flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={open}
            className="rounded-xl p-2 text-ink-secondary hover:bg-surface-muted hover:text-ink transition"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Glass Menu */}
      {open && (
        <div className="glass-popover md:hidden border-t border-line px-4 py-4 space-y-4">
          <div className="flex flex-col space-y-2.5">
            <NavLink
              to="/"
              end
              onClick={() => setOpen(false)}
              className={navLinkClass}
            >
              Home
            </NavLink>
            <NavLink
              to="/how-it-works"
              onClick={() => setOpen(false)}
              className={navLinkClass}
            >
              How It Works
            </NavLink>
            <NavLink
              to="/about"
              onClick={() => setOpen(false)}
              className={navLinkClass}
            >
              About
            </NavLink>
          </div>

          <div className="pt-3 border-t border-line flex flex-col gap-2">
            {user ? (
              <Link
                to="/dashboard"
                onClick={() => setOpen(false)}
                className="rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                Open Workspace
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-xl border border-line bg-surface px-4 py-2.5 text-center text-sm font-semibold text-ink"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="rounded-xl bg-cobalt-700 dark:bg-cobalt-500 px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Get Started Free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
