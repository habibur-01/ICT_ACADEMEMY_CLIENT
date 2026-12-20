import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Search,
  UserCircle,
  Menu,
  Moon,
  Sun,
  Settings,
  Mail,
  ChevronDown,
  User,
  LogOut,
  Shield,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function AdminTopbar({
  onMenuClick,
  onThemeToggle,
  isDark = false,
  lang = "English",
  onLangChange,
  unreadMessages = 1,
  unreadNotifications = 2,
  onProfileClick,
  onSettingsClick,
  onLogout,
}) {
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") setProfileOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
  };

  const initials = (user?.name || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <header className="z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/10 bg-header px-3 text-white sm:px-5">
      {/* Left: Menu + Attached Search Bar */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Toggle sidebar"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white/85 transition hover:bg-white/10 hover:text-white"
        >
          <Menu size={21} />
        </button>

        <form
          onSubmit={handleSearchSubmit}
          className="flex h-10 w-full max-w-md items-center overflow-hidden rounded-md border border-white/15 bg-white/10"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search here..."
            className="h-full min-w-0 flex-1 bg-transparent px-3.5 text-sm text-white outline-none placeholder:text-white/55"
          />
          <button
            type="submit"
            aria-label="Search"
            className="flex h-full w-11 shrink-0 items-center justify-center bg-accent text-white transition hover:opacity-90"
          >
            <Search size={17} />
          </button>
        </form>
      </div>

      {/* Right: Language + Circular Action Buttons + Profile Dropdown */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() =>
            onLangChange?.(lang === "English" ? "বাংলা" : "English")
          }
          className="hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-white/90 transition hover:bg-white/10 md:flex"
        >
          <span className="inline-flex h-4 w-6 items-center justify-center rounded-[2px] border border-white/20 bg-white/10 text-[10px] font-bold text-white">
            {lang === "English" ? "US" : "BD"}
          </span>
          <span>{lang}</span>
          <ChevronDown size={14} className="text-white/60" />
        </button>

        <div className="hidden h-6 w-px bg-white/15 md:block" />

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onThemeToggle}
            aria-label="Toggle theme"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:border-accent hover:bg-white/15"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <button
            type="button"
            onClick={onSettingsClick}
            aria-label="Settings"
            className="hidden h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:border-accent hover:bg-white/15 sm:flex"
          >
            <Settings size={18} />
          </button>

          <button
            type="button"
            aria-label="Messages"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:border-accent hover:bg-white/15"
          >
            <Mail size={18} />
            {unreadMessages > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-white">
                {unreadMessages}
              </span>
            )}
          </button>

          <button
            type="button"
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:border-accent hover:bg-white/15"
          >
            <Bell size={18} />
            {unreadNotifications > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ok px-1 text-[10px] font-semibold text-white">
                {unreadNotifications}
              </span>
            )}
          </button>
        </div>

        {/* Profile Trigger + Dropdown */}
        <div
          ref={profileRef}
          className="relative pl-1 sm:pl-2 border-l border-sidebar-border"
        >
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2 rounded-lg p-1 text-left transition hover:bg-white/10"
          >
            <div
              type="button"
              className="relative grid h-12 w-12 place-items-center rounded-full border-0 bg-transparent p-0 outline-none"
              onClick={() => setOpen((v) => !v)}
              aria-label="User menu"
              aria-expanded={open}
            >
              <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-white/80 bg-gradient-to-br from-indigo-500 to-[#101735] text-xs font-bold text-white shadow-md">
                {initials}
              </span>

            </div>
            <div className="hidden leading-tight sm:block">
              <p className="text-sm font-semibold text-white">Admin</p>
              <p className="text-xs text-white/65">Administrator</p>
            </div>
            <ChevronDown
              size={15}
              className={`hidden text-white/65 transition-transform sm:block ${
                profileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {profileOpen && (
            <div
              role="menu"
              className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-card py-1.5 text-text shadow-lg"
            >
              <div className="border-b border-border px-3.5 py-2.5">
                <p className="text-sm font-semibold text-text">Admin</p>
                <p className="truncate text-xs text-muted">
                  admin@ictacademy.local
                </p>
              </div>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setProfileOpen(false);
                  onProfileClick?.();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-sm text-text transition hover:bg-bg"
              >
                <User size={16} className="text-muted" />
                <span>My Profile</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setProfileOpen(false);
                  onSettingsClick?.();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-sm text-text transition hover:bg-bg"
              >
                <Shield size={16} className="text-muted" />
                <span>Account Settings</span>
              </button>

              <div className="my-1 border-t border-border" />

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout?.();
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-primary transition hover:bg-bg cursor-pointer"
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
