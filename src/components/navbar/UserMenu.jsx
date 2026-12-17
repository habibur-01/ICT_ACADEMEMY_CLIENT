
import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  LayoutDashboard,
  BookOpen,
  LogOut,
  ChevronDown,
} from "lucide-react";

export function UserMenu({ user, badgeCount, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const onEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onEscape);

    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onEscape);
    };
  }, []);

  const initials = (user?.name || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  const dashboardPath =
    user?.role === "admin" ? "/admin" : "/dashboard";

  const menuItem =
    "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 !text-sm !font-medium !text-slate-200 transition-colors hover:!bg-white/10 hover:!text-white";

  return (
    <div className="relative shrink-0" ref={ref}>
      {/* Profile Button */}
      <button
        type="button"
        className="relative grid h-10 w-10 place-items-center rounded-full border-0 bg-transparent p-0 outline-none"
        onClick={() => setOpen((v) => !v)}
        aria-label="User menu"
        aria-expanded={open}
      >
        <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-white/80 bg-gradient-to-br from-indigo-500 to-[#101735] text-xs font-bold text-white shadow-md">
          {initials}
        </span>

        {badgeCount !== undefined && badgeCount !== null && (
          <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full border-2 border-[#0d1230] bg-[#ff514b] px-1 text-[10px] font-bold text-white">
            {badgeCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute right-0 top-[calc(100%+12px)] z-[100] w-[250px] overflow-hidden rounded-xl border border-white/10 bg-[#171d3b] p-2 shadow-2xl shadow-black/30">

          {/* User Info */}
          <div className="mb-2 flex items-center gap-3 border-b border-white/10 px-3 py-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-indigo-500/20 text-indigo-300">
              <UserRound size={21} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-white">
                {user?.name || "User"}
              </p>

              <p className="mt-0.5 break-all text-xs text-slate-400">
                {user?.email || ""}
              </p>

              <span className="mt-1.5 inline-flex rounded-full border border-indigo-400/20 bg-indigo-400/10 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
                {user?.role === "admin" ? "Administrator" : "Student"}
              </span>
            </div>
          </div>

          {/* Dashboard */}
          <Link
            to={dashboardPath}
            onClick={() => setOpen(false)}
            className={menuItem}
          >
            <LayoutDashboard size={17} className="shrink-0 text-slate-400" />
            <span>
              {user?.role === "admin" ? "Admin Panel" : "My Dashboard"}
            </span>
          </Link>

          {/* Courses */}
          <Link
            to="/courses"
            onClick={() => setOpen(false)}
            className={menuItem}
          >
            <BookOpen size={17} className="shrink-0 text-slate-400" />
            <span>All Courses</span>
          </Link>

          {/* Divider */}
          <div className="my-2 border-t border-white/10" />

          {/* Logout */}
          <button
            type="button"
            className="cursor-pointer flex w-full items-center gap-3 rounded-lg border-0 bg-transparent px-3 py-2.5 text-left text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
          >
            <LogOut size={17} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
}
