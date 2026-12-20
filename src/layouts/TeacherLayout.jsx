import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  CalendarDays,
  ClipboardList,
  ExternalLink,
  FileCheck2,
  Folder,
  LayoutGrid,
  ListTree,
  LogOut,
  Megaphone,
  Menu,
  MessageCircle,
  MessagesSquare,
  Moon,
  Settings,
  Shield,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from '../components/BrandLogo';






const TEACHER_SECTIONS = [
  {
    heading: 'OVERVIEW',
    items: [
      { to: '/teacher', label: 'Dashboard', icon: LayoutGrid, end: true },
      { to: '/teacher/courses', label: 'My Courses', icon: BookOpen },
      { to: '/teacher/students', label: 'My Students', icon: Users },
      { to: '/teacher/materials', label: 'Course Materials', icon: Folder },
    ],
  },
  {
    heading: 'ACADEMIC MANAGEMENT',
    items: [
      { to: '/teacher/modules-lessons', label: 'Modules & Lessons', icon: ListTree },
      { to: '/teacher/exams', label: 'Exams & Quizzes', icon: ClipboardList },
      { to: '/teacher/assignments', label: 'Assignments', icon: FileCheck2 },
      { to: '/teacher/live-classes', label: 'Live Classes', icon: CalendarDays },
      { to: '/teacher/results', label: 'Student Results', icon: Award },
    ],
  },
  {
    heading: 'COMMUNICATION',
    items: [
      { to: '/teacher/announcements', label: 'Announcements', icon: Megaphone },
      { to: '/teacher/messages', label: 'Messages', icon: MessageCircle },
      { to: '/teacher/discussions', label: 'Discussions', icon: MessagesSquare },
    ],
  },
  {
    heading: 'ACCOUNT',
    items: [
      { to: '/teacher/profile', label: 'My Profile', icon: User },
      { to: '/teacher/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export function TeacherLayout() {
  const { theme, toggleTheme } = useTheme();
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[var(--bg)] text-[var(--tx)]">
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
          {TEACHER_SECTIONS.map((section, idx) => (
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
              await signOut();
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
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[var(--bd)] bg-[var(--cd)] px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--bd)]"
              aria-label="Open sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <p className="text-sm font-bold text-[var(--tx)]">
                {profile?.displayName ?? 'Instructor'}
              </p>
              <p className="text-xs text-[var(--mu)]">
                Instructor Workspace · Role: {profile?.role}
              </p>
            </div>
          </div>

          <button
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--bd)] text-[var(--mu)] hover:text-[var(--tx)]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 w-full mx-auto overflow-y-auto overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
