import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  ExternalLink,
  FileCheck2,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  MessagesSquare,
  Moon,
  Receipt,
  Settings,
  Shield,
  Sun,
  TrendingUp,
  Users,
  Video,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const STUDENT_NAV = [
  { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/student/courses', label: 'My Courses', icon: BookOpen },
  { to: '/student/attendance', label: 'Attendance', icon: CalendarCheck },
  { to: '/student/resources', label: 'Tutorials & Resources', icon: FolderOpen },
  { to: '/student/live-classes', label: 'Live Classes', icon: Video },
  { to: '/student/tests', label: 'MCQ Tests', icon: ClipboardCheck },
  { to: '/student/assignments', label: 'Assignments', icon: FileCheck2 },
  { to: '/student/doubts', label: 'Doubt Desk', icon: MessageSquare },
  { to: '/student/discussions', label: 'Batch Forum', icon: MessagesSquare },
  { to: '/student/fees', label: 'Fees & Invoices', icon: Receipt },
  { to: '/student/certificates', label: 'Certificates', icon: Award },
  { to: '/student/progress', label: 'Progress', icon: TrendingUp },
  { to: '/student/profile', label: 'Profile Settings', icon: Settings },
];

export function StudentLayout() {
  const { theme, toggleTheme } = useTheme();
  const { profile, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const initials = profile?.displayName
    ? profile.displayName
      .split(' ')
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()
    : 'ST';

  const handleSignOut = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[var(--bg)] text-[var(--tx)]">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden no-print"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[var(--sd)] text-slate-200 border-r border-[var(--sidebar-border)] transition-transform duration-200 lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-white/10">
          <Link to="/" onClick={() => setSidebarOpen(false)}>
            <BrandLogo compact tone="dark" />
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="lg:hidden p-1 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-5 pt-5 pb-2">
          <p className="text-xs font-medium text-slate-400">Student Portal</p>
          <p className="text-xs text-[#FF7A5C] mt-0.5 font-medium">
            {profile?.track ?? 'HSC'} Track
          </p>
        </div>

        <nav className="sidebar-scroll flex-1 overflow-y-auto px-3 py-2 space-y-1">
          {STUDENT_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${isActive
                    ? 'bg-[#EE3B2B] text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Cross-portal links for Teachers/Admins */}
        {profile && (profile.role === 'admin' || profile.role === 'teacher') && (
          <div className="mx-3 mb-3 rounded-xl bg-white/5 border border-white/10 p-2.5 space-y-1">
            <p className="px-2 pb-1 text-[11px] font-medium text-slate-400">Switch Portal</p>
            <Link
              to="/teacher"
              className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
            >
              <Users className="h-3.5 w-3.5" />
              Teacher Portal
            </Link>
            {profile.role === 'admin' && (
              <Link
                to="/admin"
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
              >
                <Shield className="h-3.5 w-3.5" />
                Admin Console
              </Link>
            )}
          </div>
        )}

        <div className="border-t border-white/10 p-4 space-y-2">
          <Link
            to="/"
            className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <span>Public Landing Page</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            onClick={handleSignOut}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/10"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--bd)] bg-[var(--cd)] px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="truncate">
              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {profile?.displayName ?? 'Student'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {profile?.email} · Role: Student View
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              to="/courses"
              className="hidden sm:inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#182246] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1F2C58] whitespace-nowrap"
            >
              Browse Catalog
            </Link>
            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            {profile?.photoURL ? (
              <img
                src={profile.photoURL}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="h-9 w-9 rounded-full object-cover border border-slate-200 dark:border-slate-700"
              />
            ) : (
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0B1026] dark:bg-[#EE3B2B] text-xs font-bold text-white">
                {initials}
              </span>
            )}
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8 w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
