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
                `flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-cobalt-50 text-cobalt-700 font-semibold border border-cobalt-200/70"
                    : "text-ink-secondary hover:bg-surface-muted hover:text-ink border border-transparent"
                }`
              }
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{label}</span>
              </span>
              {showBadge && unreadCount > 0 && (
                <span className="rounded-full bg-cobalt-700 px-2 py-0.5 font-mono text-[11px] font-bold text-white tabular-nums shrink-0">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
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
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-surface border-r border-line">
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
            className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-red-50 hover:text-semantic-error transition-colors"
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
            className="fixed inset-0 bg-ink/45 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-68 max-w-[82vw] bg-surface h-full flex flex-col shadow-popover border-r border-line">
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
                className="rounded-lg p-1.5 text-ink-secondary hover:text-ink hover:bg-surface-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {renderNavLinks(() => setMobileOpen(false))}

            <div className="p-3 border-t border-line">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink-secondary hover:bg-red-50 hover:text-semantic-error transition-colors"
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
        <header className="h-16 bg-surface/95 backdrop-blur-md border-b border-line px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-xl p-2 text-ink-secondary hover:text-ink hover:bg-surface-muted transition"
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

          <div className="flex items-center gap-2 sm:gap-3">
            {!user?.profileCompleted && (
              <Link
                to="/onboarding"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-amberwarm-50 border border-amberwarm-200 px-3 py-1 text-xs font-semibold text-amberwarm-800 hover:bg-amberwarm-100 transition"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Complete Profile
              </Link>
            )}

            {/* Notification Bell Popover */}
            <div className="relative" ref={bellRef}>
              <button
                type="button"
                onClick={() => {
                  setBellOpen((o) => !o);
                  setUserMenuOpen(false);
                }}
                aria-label="Notifications"
                aria-expanded={bellOpen}
                className="relative rounded-xl p-2 text-ink-secondary hover:text-ink hover:bg-surface-muted transition"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-cobalt-700 font-mono text-[10px] font-bold text-white flex items-center justify-center tabular-nums ring-2 ring-surface">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-line bg-surface shadow-popover overflow-hidden z-40 animate-scale-in">
                  <div className="px-4 py-3 border-b border-line flex items-center justify-between">
                    <span className="font-display text-sm font-bold text-ink">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllAsRead}
                        className="text-xs font-semibold text-cobalt-700 hover:text-cobalt-800 hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-line">
                    {notifications.length > 0 ? (
                      notifications.slice(0, 5).map((item) => (
                        <NotificationItem
                          key={item.id}
                          notification={item}
                          compact
                          onMarkRead={markAsRead}
                          onNavigate={() => setBellOpen(false)}
                        />
                      ))
                    ) : (
                      <p className="p-6 text-center text-xs text-ink-secondary">
                        No notifications yet.
                      </p>
                    )}
                  </div>

                  <Link
                    to="/notifications"
                    onClick={() => setBellOpen(false)}
                    className="block border-t border-line px-4 py-2.5 text-center text-xs font-semibold text-cobalt-700 hover:bg-surface-muted transition"
                  >
                    View all notifications
                  </Link>
                </div>
              )}
            </div>

            {/* User Account Dropdown */}
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen((o) => !o);
                  setBellOpen(false);
                }}
                aria-label="Account menu"
                aria-expanded={userMenuOpen}
                className="flex items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-2.5 hover:bg-surface-muted transition"
              >
                <Avatar name={user?.name} src={user?.avatar} size="sm" />
                <span className="hidden sm:block text-sm font-medium text-ink max-w-[130px] truncate">
                  {user?.name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-ink-muted hidden sm:block" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-line bg-surface shadow-popover overflow-hidden z-40 animate-scale-in">
                  <div className="px-4 py-3 border-b border-line">
                    <p className="font-display text-sm font-bold text-ink truncate">
                      {user?.name}
                    </p>
                    <p className="text-xs text-ink-secondary truncate">
                      {user?.email}
                    </p>
                  </div>
                  <div className="p-1.5 space-y-0.5">
                    <Link
                      to="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-secondary hover:bg-surface-muted hover:text-ink transition"
                    >
                      <User className="h-4 w-4" />
                      <span>My Profile</span>
                    </Link>
                    <Link
                      to="/profile/edit"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-secondary hover:bg-surface-muted hover:text-ink transition"
                    >
                      <UserCog className="h-4 w-4" />
                      <span>Edit Skills</span>
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-ink-secondary hover:bg-surface-muted hover:text-ink transition"
                    >
                      <SettingsIcon className="h-4 w-4" />
                      <span>Settings</span>
                    </Link>
                  </div>
                  <div className="p-1.5 border-t border-line">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-semantic-error hover:bg-red-50 transition"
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
