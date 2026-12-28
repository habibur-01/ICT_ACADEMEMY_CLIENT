import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bell,
  BookOpen,
  CheckCircle2,
  KeyRound,
  LogOut,
  Mail,
  Moon,
  Palette,
  Settings,
  Shield,
  Sun,
  User,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { errorToast, successToast } from "../../utils/alert";

const PREFS_KEY = "ict_teacher_settings_prefs";

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw
      ? JSON.parse(raw)
      : {
          assignmentAlerts: true,
          forumReplies: true,
          liveClassReminders: true,
        };
  } catch {
    return {
      assignmentAlerts: true,
      forumReplies: true,
      liveClassReminders: true,
    };
  }
}

export function TeacherSettingsPage() {
  const { user, profile, sendVerification, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [verifySent, setVerifySent] = useState(false);
  const [sendingVerify, setSendingVerify] = useState(false);
  const [prefs, setPrefs] = useState(loadPrefs);

  const togglePref = (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      successToast("Preference saved");
    } catch {
      errorToast("Could not save preference");
    }
  };

  const handleSendVerification = async () => {
    setSendingVerify(true);
    try {
      const ok = await sendVerification();
      if (ok) {
        setVerifySent(true);
        successToast("Verification link sent to your email");
      } else {
        errorToast("Could not send verification link");
      }
    } catch (err) {
      errorToast(err?.message || "Failed to send verification email");
    } finally {
      setSendingVerify(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1026] via-[#1B2559] to-[#312E81] p-6 sm:p-7 text-white shadow-sm">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-indigo-400/20 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 border border-white/15">
              <Settings className="h-6 w-6 text-indigo-200" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">
                Instructor Settings
              </h1>
              <p className="mt-0.5 text-sm text-indigo-100/80">
                Manage workspace theme, notification preferences, and account security.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
                user?.emailVerified
                  ? "border-emerald-400/40 bg-emerald-500/20 text-emerald-100"
                  : "border-amber-400/40 bg-amber-500/20 text-amber-100"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {user?.emailVerified ? "Verified Account" : "Verification Pending"}
            </span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appearance */}
        <section className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-[var(--ac)]" />
            <h2 className="text-base font-bold text-[var(--tx)]">Appearance</h2>
          </div>
          <p className="text-xs text-[var(--mu)]">
            Choose how the instructor workspace looks on this device.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => theme === "dark" && toggleTheme()}
              className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all ${
                theme === "light"
                  ? "border-[var(--ac)] bg-[var(--ac)]/10 ring-2 ring-[var(--ac)]/20"
                  : "border-[var(--bd)] bg-[var(--bg)] hover:border-[var(--ac)]/50"
              }`}
            >
              <Sun className="h-5 w-5 text-amber-500" />
              <div>
                <p className="text-xs font-bold text-[var(--tx)]">Light Mode</p>
                <p className="text-[11px] text-[var(--mu)]">Clean bright workspace</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => theme === "light" && toggleTheme()}
              className={`flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-all ${
                theme === "dark"
                  ? "border-[var(--ac)] bg-[var(--ac)]/10 ring-2 ring-[var(--ac)]/20"
                  : "border-[var(--bd)] bg-[var(--bg)] hover:border-[var(--ac)]/50"
              }`}
            >
              <Moon className="h-5 w-5 text-indigo-400" />
              <div>
                <p className="text-xs font-bold text-[var(--tx)]">Dark Mode</p>
                <p className="text-[11px] text-[var(--mu)]">Easy on the eyes at night</p>
              </div>
            </button>
          </div>
        </section>

        {/* Notification Preferences */}
        <section className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-[var(--ac)]" />
            <h2 className="text-base font-bold text-[var(--tx)]">Workspace Preferences</h2>
          </div>
          <p className="text-xs text-[var(--mu)]">
            Customize reminders and alerts for your assigned batches.
          </p>

          <div className="space-y-3">
            {[
              {
                key: "assignmentAlerts",
                title: "Assignment Submissions",
                desc: "Highlight pending student submissions needing grading.",
              },
              {
                key: "forumReplies",
                title: "Batch Forum Activity",
                desc: "Show alerts for new student questions in your batch forum.",
              },
              {
                key: "liveClassReminders",
                title: "Live Class Reminders",
                desc: "Remind you to submit meeting links before scheduled classes.",
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--bd)] bg-[var(--bg)] p-3.5 cursor-pointer hover:border-[var(--ac)]/40"
              >
                <div>
                  <p className="text-xs font-bold text-[var(--tx)]">{item.title}</p>
                  <p className="text-[11px] text-[var(--mu)] mt-0.5">{item.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(prefs[item.key])}
                  onChange={() => togglePref(item.key)}
                  className="h-4 w-4 rounded border-[var(--bd)] accent-[var(--ac)]"
                />
              </label>
            ))}
          </div>
        </section>

        {/* Account & Verification */}
        <section className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[var(--ac)]" />
            <h2 className="text-base font-bold text-[var(--tx)]">Account & Verification</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-[var(--bd)] bg-[var(--bg)] p-3.5">
              <p className="text-[var(--mu)] flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" />
                Email Address
              </p>
              <p className="mt-1 font-semibold text-[var(--tx)] truncate">
                {profile?.email || user?.email || "—"}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--bd)] bg-[var(--bg)] p-3.5">
              <p className="text-[var(--mu)]">Account Role</p>
              <p className="mt-1 font-semibold text-[var(--tx)] capitalize">
                {user?.role || profile?.role || "Instructor"}
              </p>
            </div>
          </div>

          {user && !user.emailVerified && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs">
              <span className="text-[var(--tx)]">
                {verifySent
                  ? "Verification link sent to your email inbox."
                  : "Verify your email to ensure uninterrupted instructor access."}
              </span>
              {!verifySent && (
                <button
                  type="button"
                  disabled={sendingVerify}
                  onClick={handleSendVerification}
                  className="rounded-lg bg-[var(--ac)] disabled:opacity-50 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  {sendingVerify ? "Sending..." : "Send Link"}
                </button>
              )}
            </div>
          )}
        </section>

        {/* Quick Actions & Security */}
        <section className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[var(--ac)]" />
            <h2 className="text-base font-bold text-[var(--tx)]">Profile & Session</h2>
          </div>
          <p className="text-xs text-[var(--mu)]">
            Update your name, phone number, avatar, or change your account password.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              to="/teacher/profile"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--ac)] hover:opacity-90 px-4 py-2.5 text-xs font-semibold text-white"
            >
              <User className="h-3.5 w-3.5" />
              Profile & Password
            </Link>
            <Link
              to="/teacher/courses"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--bd)] bg-[var(--bg)] hover:border-[var(--ac)] px-4 py-2.5 text-xs font-semibold text-[var(--tx)]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              My Courses
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--pr)]/30 bg-[var(--pr)]/10 px-4 py-2.5 text-xs font-semibold text-[var(--pr)] hover:opacity-90"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
