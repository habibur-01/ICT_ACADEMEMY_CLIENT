import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  LogOut,
  Shield,
  X,
} from "lucide-react";

import { BrandLogo } from "../BrandLogo";
import { useAuth } from "../../context/AuthContext";
import { ADMIN_SECTIONS } from "../../data/adminMenu";


const isGroupPathMatch = (pathname, group) =>
  group.matchPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );

export default function AdminSidebar({ isOpen, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [openGroups, setOpenGroups] = useState(() => {
    const initial = {};

    ADMIN_SECTIONS.forEach((section) => {
      section.items.forEach((item) => {
        if (item.type === "group") {
          initial[item.key] = isGroupPathMatch(location.pathname, item);
        }
      });
    });

    return initial;
  });

  useEffect(() => {
    ADMIN_SECTIONS.forEach((section) => {
      section.items.forEach((item) => {
        if (
          item.type === "group" &&
          isGroupPathMatch(location.pathname, item)
        ) {
          setOpenGroups((previous) =>
            previous[item.key]
              ? previous
              : { ...previous, [item.key]: true }
          );
        }
      });
    });
  }, [location.pathname]);

  const toggleGroup = (key) => {
    setOpenGroups((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const handleSignOut = async () => {
    await logout();
    navigate("/");
  };

  const closeSidebar = () => {
    onClose?.();
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden no-print"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[var(--sidebar-border)] bg-[var(--sd)] text-slate-200 transition-transform duration-200 lg:static lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--sidebar-border)] px-5">
          <Link to="/" onClick={closeSidebar}>
            <BrandLogo compact tone="dark" />
          </Link>

          <button
            type="button"
            onClick={closeSidebar}
            className="p-1 text-slate-400 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="sidebar-scroll flex-1 overflow-y-auto px-3 py-4">
          {ADMIN_SECTIONS.map((section, sectionIndex) => (
            <div
              key={section.heading}
              className={
                sectionIndex > 0
                  ? "mt-4 border-t border-[var(--sidebar-border)] pt-4"
                  : ""
              }
            >
              <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {section.heading}
              </p>

              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;

                  if (item.type === "link") {
                    return (
                      <NavLink
                        key={item.key}
                        to={item.to}
                        end={item.end}
                        onClick={closeSidebar}
                        className={({ isActive }) =>
                          `flex items-center justify-between gap-2.5 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${isActive
                            ? "bg-[var(--pr)] text-white"
                            : "text-slate-100 hover:bg-white/10 hover:text-white"
                          }`
                        }
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <Icon className="h-4 w-4 shrink-0 opacity-90" />
                          <span className="truncate">{item.label}</span>
                        </span>

                        {item.showChevron && (
                          <ChevronRight className="h-4 w-4 shrink-0 opacity-70" />
                        )}
                      </NavLink>
                    );
                  }

                  const isOpen = Boolean(openGroups[item.key]);
                  const isGroupActive = isGroupPathMatch(
                    location.pathname,
                    item
                  );

                  return (
                    <div key={item.key} className="space-y-0.5">
                      <button
                        type="button"
                        onClick={() => toggleGroup(item.key)}
                        aria-expanded={isOpen}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-left transition-colors ${isGroupActive
                          ? "bg-white/10 text-white"
                          : "text-slate-100 hover:bg-white/10 hover:text-white"
                          }`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <Icon className="h-4 w-4 shrink-0 opacity-90" />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold leading-tight">
                              {item.label}
                            </span>
                            <span className="mt-0.5 block truncate text-[10.5px] font-normal leading-tight text-slate-400">
                              {item.subtitle}
                            </span>
                          </span>
                        </span>

                        {isOpen ? (
                          <ChevronDown className="h-4 w-4 shrink-0 opacity-80" />
                        ) : (
                          <ChevronRight className="h-4 w-4 shrink-0 opacity-70" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="ml-5 space-y-0.5 border-l border-white/15 py-1 pl-3">
                          {item.children.map((child) => (
                            <NavLink
                              key={child.to}
                              to={child.to}
                              end={child.end}
                              onClick={closeSidebar}
                              className={({ isActive }) =>
                                `block whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${isActive
                                  ? "bg-[var(--pr)] text-white"
                                  : "text-slate-300 hover:bg-white/10 hover:text-white"
                                }`
                              }
                            >
                              {child.label}
                            </NavLink>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="mx-3 mb-3 shrink-0 space-y-1 rounded-xl border border-white/10 bg-white/5 p-2.5">
          <p className="px-2 pb-1 text-[11px] font-medium text-slate-400">
            Preview Portals
          </p>

          <Link
            to="/student"
            onClick={closeSidebar}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Student Portal
          </Link>

          <Link
            to="/teacher"
            onClick={closeSidebar}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            <Shield className="h-3.5 w-3.5" />
            Teacher Portal
          </Link>
        </div>

        <div className="shrink-0 space-y-2 border-t border-white/10 p-4">
          <Link
            to="/"
            onClick={closeSidebar}
            className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10"
          >
            <span>Public Landing Page</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
