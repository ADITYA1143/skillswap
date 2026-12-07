import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ArrowLeftRight,
  Bell,
  Calendar,
  ChevronDown,
  Compass,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings as SettingsIcon,
  Sparkles,
  User,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useNotifications } from "../hooks/useNotifications";
import Avatar from "./Avatar";
import BrandLogo from "./BrandLogo";
import NotificationItem from "./NotificationItem";
import ThemeToggle from "./ThemeToggle";

const NAV_GROUPS = [
  {
    label: "Workspace",
    items: [
      { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    ],
  },
  {
    label: "Discover",
    items: [
      { to: "/explore", label: "Explore Skills", icon: Compass },
      { to: "/matches", label: "My Matches", icon: ArrowLeftRight },
    ],
  },
  {
    label: "Collaborate",
    items: [
      { to: "/requests", label: "Requests", icon: Inbox },
      { to: "/connections", label: "Connections", icon: Users },
      { to: "/messages", label: "Messages", icon: MessageSquare },
      { to: "/sessions", label: "Sessions", icon: Calendar },
      { to: "/notifications", label: "Notifications", icon: Bell, showBadge: true },
    ],
  },
  {
    label: "Account",
    items: [
      { to: "/profile", label: "My Profile", icon: User, end: true },
      { to: "/profile/edit", label: "Edit Skills", icon: UserCog },
      { to: "/onboarding", label: "Profile Setup", icon: Sparkles },
      { to: "/settings", label: "Settings", icon: SettingsIcon },
    ],
  },
];

function AppLayout({ title, subtitle, children }) {
  const { user, logout } = useAuth();
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
  } = useNotifications();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const bellRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) {
        setBellOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setBellOpen(false);
        setUserMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    setUserMenuOpen(false);
    setMobileOpen(false);
    await logout();
    navigate("/login", { replace: true });
  };

  const renderNavLinks = (onNavigate) => (
    <nav
      className="flex-1 px-3 py-4 space-y-5 overflow-y-auto"
      aria-label="Workspace navigation"
    >
      {NAV_GROUPS.map((group) => (
        <div key={group.label} className="space-y-1">
          <p className="px-3 pb-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-ink-muted">
            {group.label}
          </p>
          {group.items.map(({ to, label, icon: Icon, showBadge, end }) => (
            <NavLink
              key={to}
              to={to}
              end={Boolean(end)}
              onClick={onNavigate}
              className={({ isActive }) =>
                `group relative flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm transition-all duration-150 ${
                  isActive
                    ? "bg-cobalt-50 text-cobalt-800 border border-cobalt-200/90 dark:bg-cobalt-900/50 dark:text-cobalt-200 dark:border-cobalt-700/70 font-semibold shadow-xs"
                    : "text-ink-secondary font-medium hover:bg-surface-muted hover:text-ink dark:hover:bg-surface-elevated border border-transparent"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        isActive
                          ? "text-cobalt-700 dark:text-cobalt-300"
                          : "text-ink-muted group-hover:text-ink"
                      }`}
                    />
                    <span className="truncate">{label}</span>
                  </span>
                  {showBadge && unreadCount > 0 && (
                    <span className="rounded-full bg-cobalt-700 dark:bg-cobalt-500 px-2 py-0.5 font-mono text-[11px] font-bold text-white tabular-nums shrink-0 shadow-xs">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-canvas flex text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-surface dark:bg-surface-muted border-r border-line z-30">
        <div className="h-16 px-5 flex items-center border-b border-line">
          <Link to="/dashboard" aria-label="SkillSwap Dashboard">
            <BrandLogo size="sm" />
          </Link>
        </div>

        {renderNavLinks()}

        <div className="p-3 border-t border-line">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-red-50 hover:text-semantic-error dark:hover:bg-red-950/60 dark:hover:text-red-300 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="glass-backdrop fixed inset-0"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] bg-surface dark:bg-surface-muted h-full flex flex-col shadow-popover border-r border-line">
            <div className="h-16 px-5 flex items-center justify-between border-b border-line">
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                aria-label="SkillSwap Dashboard"
              >
                <BrandLogo size="sm" />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-ink-secondary hover:text-ink hover:bg-surface-elevated"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {renderNavLinks(() => setMobileOpen(false))}

            <div className="p-3 border-t border-line">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-red-50 hover:text-semantic-error dark:hover:bg-red-950/60 dark:hover:text-red-300 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="h-16 bg-surface/95 dark:bg-surface-muted/95 backdrop-blur-md border-b border-line px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-xl p-2 text-ink-secondary hover:text-ink hover:bg-surface-muted dark:hover:bg-surface-elevated transition"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-lg font-bold text-ink tracking-tight truncate">
                {title || "SkillSwap"}
              </h1>
              {subtitle && (
                <p className="hidden sm:block text-xs text-ink-secondary truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {!user?.profileCompleted && (
              <Link
                to="/onboarding"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-amberwarm-50 dark:bg-amberwarm-950/60 border border-amberwarm-200 dark:border-amberwarm-700/70 px-3 py-1 text-xs font-semibold text-amberwarm-800 dark:text-amberwarm-300 hover:bg-amberwarm-100 dark:hover:bg-amberwarm-900/60 transition"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Complete Profile
              </Link>
            )}

            {/* Theme Toggle placed immediately before Notification Bell */}
            <ThemeToggle />

            {/* Glassmorphic Notification Bell Popover */}
            <div className="relative" ref={bellRef}>
              <button
                type="button"
                onClick={() => {
                  setBellOpen((o) => !o);
                  setUserMenuOpen(false);
                }}
                aria-label="Notifications"
                aria-expanded={bellOpen}
                aria-haspopup="true"
                className={`relative inline-flex h-9 w-9 items-center justify-center rounded-xl border transition ${
                  bellOpen
                    ? "border-cobalt-300 bg-cobalt-50 text-cobalt-700 dark:border-cobalt-700 dark:bg-cobalt-900/60 dark:text-cobalt-300"
                    : "border-line bg-surface text-ink-secondary hover:text-ink hover:bg-surface-muted dark:hover:bg-surface-elevated"
                }`}
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-cobalt-700 dark:bg-cobalt-500 font-mono text-[10px] font-bold text-white flex items-center justify-center tabular-nums ring-2 ring-surface shadow-xs">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div
                  role="region"
                  aria-label="Recent notifications"
                  className="glass-popover fixed inset-x-4 top-[4.25rem] sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-96 rounded-2xl overflow-hidden z-50 animate-scale-in"
                >
                  <div className="px-4 py-3 border-b border-line/80 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-bold text-ink">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <span className="rounded-full bg-cobalt-100 dark:bg-cobalt-900/80 px-2 py-0.5 font-mono text-[11px] font-bold text-cobalt-800 dark:text-cobalt-200 tabular-nums">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllAsRead}
                        className="text-xs font-semibold text-cobalt-700 dark:text-cobalt-300 hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-line/80">
                    {notifications.length > 0 ? (
                      notifications.slice(0, 6).map((item) => (
                        <NotificationItem
                          key={item.id}
                          notification={item}
                          compact
                          onMarkRead={markAsRead}
                          onNavigate={() => setBellOpen(false)}
                        />
                      ))
                    ) : (
                      <div className="px-6 py-8 text-center space-y-1.5">
                        <Bell className="h-5 w-5 text-ink-muted mx-auto" />
                        <p className="text-xs font-medium text-ink-secondary">
                          You&apos;re all caught up.
                        </p>
                      </div>
                    )}
                  </div>

                  <Link
                    to="/notifications"
                    onClick={() => setBellOpen(false)}
                    className="block border-t border-line/80 bg-surface-muted/70 px-4 py-2.5 text-center text-xs font-semibold text-cobalt-700 dark:text-cobalt-300 hover:bg-cobalt-50 dark:hover:bg-cobalt-950/60 transition"
                  >
                    View all notifications
                  </Link>
                </div>
              )}
            </div>

            {/* Glassmorphic User Account Dropdown */}
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen((o) => !o);
                  setBellOpen(false);
                }}
                aria-label="Account menu"
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-2.5 transition ${
                  userMenuOpen
                    ? "border-cobalt-300 bg-cobalt-50/70 dark:border-cobalt-700 dark:bg-cobalt-900/50"
                    : "border-line bg-surface hover:bg-surface-muted dark:hover:bg-surface-elevated"
                }`}
              >
                <Avatar name={user?.name} src={user?.avatar} size="sm" />
                <span className="hidden sm:block text-sm font-medium text-ink max-w-[130px] truncate">
                  {user?.name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-ink-muted hidden sm:block" />
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  className="glass-popover absolute right-0 mt-2 w-60 rounded-2xl overflow-hidden z-50 animate-scale-in"
                >
                  <div className="px-4 py-3 border-b border-line/80">
                    <p className="font-display text-sm font-bold text-ink truncate">
                      {user?.name}
                    </p>
                    <p className="text-xs text-ink-secondary truncate">
                      {user?.email}
                    </p>
                  </div>
                  <div className="p-1.5 space-y-0.5">
                    <Link
                      role="menuitem"
                      to="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-cobalt-50 hover:text-cobalt-800 dark:hover:bg-cobalt-900/50 dark:hover:text-cobalt-200 transition"
                    >
                      <User className="h-4 w-4" />
                      <span>My Profile</span>
                    </Link>
                    <Link
                      role="menuitem"
                      to="/profile/edit"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-cobalt-50 hover:text-cobalt-800 dark:hover:bg-cobalt-900/50 dark:hover:text-cobalt-200 transition"
                    >
                      <UserCog className="h-4 w-4" />
                      <span>Edit Skills</span>
                    </Link>
                    <Link
                      role="menuitem"
                      to="/settings"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-cobalt-50 hover:text-cobalt-800 dark:hover:bg-cobalt-900/50 dark:hover:text-cobalt-200 transition"
                    >
                      <SettingsIcon className="h-4 w-4" />
                      <span>Settings</span>
                    </Link>
                  </div>
                  <div className="p-1.5 border-t border-line/80">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-semantic-error dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/60 transition"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AppLayout;
