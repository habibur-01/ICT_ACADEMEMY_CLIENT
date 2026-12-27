import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu as HeadlessMenu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import {
  Bell,
  BookOpen,
  CalendarPlus,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  MessagesSquare,
  Moon,
  Search,
  Settings,
  Shield,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';
import { TEACHER_SECTIONS } from '../data/menu';



export function TeacherLayout() {
  const { theme, toggleTheme } = useTheme();
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isGroupMatch = (group) =>
    group.matchPaths?.some(
      (path) => location.pathname === path || location.pathname.startsWith(`${path}/`)
    );

  const [openGroups, setOpenGroups] = useState(() => {
    const initial = {};
    TEACHER_SECTIONS?.forEach((section) => {
      section.items.forEach((item) => {
        if (item.type === 'group') {
          initial[item.key] = isGroupMatch(item);
        }
      });
    });
    return initial;
  });

  useEffect(() => {
    TEACHER_SECTIONS?.forEach((section) => {
      section.items.forEach((item) => {
        if (item.type === 'group' && isGroupMatch(item)) {
          setOpenGroups((prev) => (prev[item.key] ? prev : { ...prev, [item.key]: true }));
        }
      });
    });
  }, [location.pathname]);

  const toggleGroup = (key) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-bg text-text">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden no-print"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[var(--sd)] text-slate-200 border-r border-[var(--sidebar-border)] transition-transform duration-200 lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-[var(--sidebar-border)] shrink-0">
          <Link to="/">
            <BrandLogo compact tone="dark" />
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="sidebar-scroll flex-1 overflow-y-auto px-3 py-4">
          {TEACHER_SECTIONS?.map((section, idx) => (
            <div
              key={section.heading}
              className={idx > 0 ? 'mt-4 pt-4 border-t border-[var(--sidebar-border)]' : ''}
            >
              <p className="px-3 pb-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                {section.heading}
              </p>

              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  if (item.type === 'group') {
                    const isOpen = Boolean(openGroups[item.key]);
                    const active = isGroupMatch(item);
                    return (
                      <div key={item.key}>
                        <button
                          type="button"
                          onClick={() => toggleGroup(item.key)}
                          className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                            active
                              ? 'bg-white/15 text-white'
                              : 'text-slate-100 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-3 whitespace-nowrap">
                            <Icon className="h-4 w-4 shrink-0 opacity-90" />
                            <span>{item.label}</span>
                          </span>
                          {isOpen ? (
                            <ChevronDown className="h-4 w-4 shrink-0 opacity-80" />
                          ) : (
                            <ChevronRight className="h-4 w-4 shrink-0 opacity-80" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="mt-1 ml-4 space-y-0.5 border-l border-white/15 pl-3">
                            {item.children.map((child) => (
                              <NavLink
                                key={child.to}
                                to={child.to}
                                end={child.end}
                                onClick={() => setSidebarOpen(false)}
                                className={({ isActive }) =>
                                  `block rounded-md px-2.5 py-2 text-xs font-medium transition-colors ${
                                    isActive
                                      ? 'bg-[var(--pr)] text-white'
                                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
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
                  }
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap ${isActive
                          ? 'bg-[var(--pr)] text-white'
                          : 'text-slate-100 hover:bg-white/10 hover:text-white'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0 opacity-90" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="mx-3 mb-3 rounded-xl bg-white/5 border border-white/10 p-2.5 space-y-1 shrink-0">
          <p className="px-2 pb-1 text-[11px] font-medium text-slate-400">Switch Portal</p>
          <Link
            to="/student"
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            <BookOpen className="h-3.5 w-3.5" />
            Student View
          </Link>
          {profile?.role === 'admin' && (
            <Link
              to="/admin"
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              <Shield className="h-3.5 w-3.5" />
              Admin Console
            </Link>
          )}
        </div>

        <div className="border-t border-white/10 p-4 space-y-2 shrink-0">
          <Link
            to="/"
            className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10"
          >
            <span>Public Landing Page</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            onClick={async () => {
              await logout();
              navigate('/');
            }}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--bd)] bg-[var(--cd)]/95 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--bd)] text-[var(--tx)]"
              aria-label="Open sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="hidden sm:flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Instructor Portal
            </div>

            <div className="hidden md:flex items-center gap-2 rounded-xl border border-[var(--bd)] bg-[var(--bg)] px-3 py-1.5 w-64 lg:w-80">
              <Search className="h-3.5 w-3.5 text-[var(--mu)] shrink-0" />
              <input
                type="text"
                placeholder="Jump to courses, exams, forum..."
                onKeyDown={(e) => {
                  if (e.key !== 'Enter') return;
                  const q = e.currentTarget.value.trim().toLowerCase();
                  if (!q) return;
                  if (q.includes('exam') || q.includes('quiz')) navigate('/teacher/exams');
                  else if (q.includes('live') || q.includes('class')) navigate('/teacher/live-classes');
                  else if (q.includes('forum') || q.includes('discuss')) navigate('/teacher/discussions');
                  else if (q.includes('assign')) navigate('/teacher/assignments');
                  else if (q.includes('material') || q.includes('note')) navigate('/teacher/materials');
                  else if (q.includes('student')) navigate('/teacher/students');
                  else navigate('/teacher/courses');
                  e.currentTarget.value = '';
                }}
                className="w-full bg-transparent text-xs text-[var(--tx)] placeholder:text-[var(--mu)] outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <Link
              to="/teacher/live-classes"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              <span>Schedule Live</span>
            </Link>

            <Link
              to="/teacher/discussions"
              title="Batch Forum"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)] hover:text-indigo-600 transition-colors"
            >
              <MessagesSquare className="h-4 w-4" />
            </Link>

            <Link
              to="/teacher/announcements"
              title="Announcements"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)] hover:text-indigo-600 transition-colors"
            >
              <Bell className="h-4 w-4" />
            </Link>

            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)] hover:text-[var(--tx)] transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <HeadlessMenu as="div" className="relative">
              <MenuButton className="flex items-center gap-2.5 rounded-xl border border-[var(--bd)] bg-[var(--bg)] py-1 pl-1.5 pr-2.5 hover:border-indigo-400 transition-colors">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-violet-600 text-[11px] font-bold text-white">
                  {(profile?.displayName || 'IN')
                    .split(/\s+/)
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((w) => w[0].toUpperCase())
                    .join('')}
                </div>
                <div className="hidden lg:block text-left leading-tight">
                  <p className="text-xs font-bold text-[var(--tx)] max-w-[120px] truncate">
                    {profile?.displayName ?? 'Instructor'}
                  </p>
                  <p className="text-[10px] font-medium text-[var(--mu)] capitalize">
                    {profile?.role || 'teacher'}
                  </p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-[var(--mu)]" />
              </MenuButton>

              <MenuItems
                anchor="bottom end"
                transition
                className="z-[9999] mt-2 w-48 rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-1.5 shadow-xl outline-none transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0"
              >
                <MenuItem>
                  <Link
                    to="/teacher/profile"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--tx)] data-focus:bg-[var(--bg)]"
                  >
                    <User className="h-3.5 w-3.5 text-indigo-500" />
                    My Profile
                  </Link>
                </MenuItem>
                <MenuItem>
                  <Link
                    to="/teacher/settings"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--tx)] data-focus:bg-[var(--bg)]"
                  >
                    <Settings className="h-3.5 w-3.5 text-slate-500" />
                    Settings
                  </Link>
                </MenuItem>
                <div className="my-1 border-t border-[var(--bd)]" />
                <MenuItem>
                  <button
                    type="button"
                    onClick={async () => {
                      await logout();
                      navigate('/');
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 data-focus:bg-red-50 dark:data-focus:bg-red-950/30"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </MenuItem>
              </MenuItems>
            </HeadlessMenu>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full mx-auto overflow-y-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
