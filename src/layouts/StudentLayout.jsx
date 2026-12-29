import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu as HeadlessMenu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import {
  Award,
  BookOpen,
  CalendarCheck,
  ChevronDown,
  ClipboardCheck,
  Compass,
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
  Search,
  Settings,
  Shield,
  Sun,
  TrendingUp,
  User,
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
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--bd)] bg-[var(--cd)]/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--bd)] bg-[var(--bg)] text-[var(--tx)]"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="hidden sm:flex items-center gap-2 rounded-full border border-[#EE3B2B]/25 bg-[#EE3B2B]/10 px-3 py-1 text-[11px] font-bold text-[#EE3B2B]">
              <span className="h-2 w-2 rounded-full bg-[#EE3B2B] animate-pulse" />
              {profile?.track ? `${profile.track} Portal` : 'Student Portal'}
            </div>

            <div className="hidden md:flex items-center gap-2 rounded-xl border border-[var(--bd)] bg-[var(--bg)] px-3 py-1.5 w-64 lg:w-80">
              <Search className="h-3.5 w-3.5 text-[var(--mu)] shrink-0" />
              <input
                type="text"
                placeholder="Jump to courses, exams, live classes..."
                onKeyDown={(e) => {
                  if (e.key !== 'Enter') return;
                  const q = e.currentTarget.value.trim().toLowerCase();
                  if (!q) return;
                  if (q.includes('exam') || q.includes('quiz') || q.includes('test')) navigate('/student/tests');
                  else if (q.includes('live') || q.includes('class')) navigate('/student/live-classes');
                  else if (q.includes('attend')) navigate('/student/attendance');
                  else if (q.includes('forum') || q.includes('discuss')) navigate('/student/discussions');
                  else if (q.includes('doubt') || q.includes('support')) navigate('/student/doubts');
                  else if (q.includes('assign')) navigate('/student/assignments');
                  else if (q.includes('material') || q.includes('resource')) navigate('/student/resources');
                  else if (q.includes('cert')) navigate('/student/certificates');
                  else if (q.includes('fee') || q.includes('invoice')) navigate('/student/fees');
                  else navigate('/student/courses');
                  e.currentTarget.value = '';
                }}
                className="w-full bg-transparent text-xs text-[var(--tx)] placeholder:text-[var(--mu)] outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <Link
              to="/courses"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-[#EE3B2B] hover:bg-[#D62F20] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors whitespace-nowrap"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Browse Catalog</span>
            </Link>

            <Link
              to="/student/discussions"
              title="Batch Forum"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)] hover:text-[#EE3B2B] transition-colors"
            >
              <MessagesSquare className="h-4 w-4" />
            </Link>

            <Link
              to="/student/doubts"
              title="Doubt Desk"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)] hover:text-[#EE3B2B] transition-colors"
            >
              <MessageSquare className="h-4 w-4" />
            </Link>

            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)] hover:text-[var(--tx)] transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <HeadlessMenu as="div" className="relative">
              <MenuButton className="flex items-center gap-2.5 rounded-xl border border-[var(--bd)] bg-[var(--bg)] py-1 pl-1.5 pr-2.5 hover:border-[#EE3B2B]/50 transition-colors">
                {profile?.photoURL ? (
                  <img
                    src={profile.photoURL}
                    alt={profile.displayName}
                    referrerPolicy="no-referrer"
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#EE3B2B] to-indigo-600 text-[11px] font-bold text-white">
                    {initials}
                  </span>
                )}
                <div className="hidden lg:block text-left leading-tight">
                  <p className="text-xs font-bold text-[var(--tx)] max-w-[120px] truncate">
                    {profile?.displayName ?? 'Student'}
                  </p>
                  <p className="text-[10px] font-medium text-[var(--mu)] truncate max-w-[120px]">
                    {profile?.track ? `${profile.track} Track` : 'Student'}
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
                    to="/student/courses"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--tx)] data-focus:bg-[var(--bg)]"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-indigo-500" />
                    My Courses
                  </Link>
                </MenuItem>
                <MenuItem>
                  <Link
                    to="/student/profile"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--tx)] data-focus:bg-[var(--bg)]"
                  >
                    <User className="h-3.5 w-3.5 text-[#EE3B2B]" />
                    Profile Settings
                  </Link>
                </MenuItem>
                <div className="my-1 border-t border-[var(--bd)]" />
                <MenuItem>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-rose-600 data-focus:bg-rose-500/10"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </MenuItem>
              </MenuItems>
            </HeadlessMenu>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8 w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
