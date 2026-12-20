import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, LogOut, Moon, Shield, Sun, User } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
export function TeacherSettingsPage() {
  const { user, profile, sendVerification, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [verifySent, setVerifySent] = useState(false);
  return <div className="max-w-2xl space-y-6">
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
        Settings
      </h1>
      <p className="mt-1 text-sm text-[var(--mu)]">
        Manage your appearance preferences, email verification, and instructor account controls.
      </p>
    </div>

    {/* Appearance */}
    <section className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 flex items-center justify-between gap-4">
      <div>
        <h2 className="text-sm font-bold text-[var(--tx)]">Color Theme</h2>
        <p className="text-xs text-[var(--mu)] mt-0.5">
          Currently using {theme === "dark" ? "Dark" : "Light"} mode.
        </p>
      </div>
      <button type="button" onClick={toggleTheme} className="inline-flex items-center gap-2 rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-4 py-2 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)]">
        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        Switch to {theme === "dark" ? "Light" : "Dark"}
      </button>
    </section>

    {/* Account Security */}
    <section className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 space-y-4">
      <div className="flex items-center gap-2">
        <Shield className="h-4 w-4 text-[var(--ac)]" />
        <h2 className="text-sm font-bold text-[var(--tx)]">Account & Verification</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] p-3">
          <p className="text-[var(--mu)]">Email Address</p>
          <p className="mt-1 font-semibold text-[var(--tx)] truncate">{profile?.email}</p>
        </div>
        <div className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] p-3">
          <p className="text-[var(--mu)]">Verification Status</p>
          <p className="mt-1 font-semibold inline-flex items-center gap-1 text-[var(--ok)]">
            {user?.emailVerified ? <>
              <CheckCircle2 className="h-3.5 w-3.5" /> Verified
            </> : <span className="text-amber-600 dark:text-amber-400">Pending verification</span>}
          </p>
        </div>
      </div>

      {user && !user.emailVerified && <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs">
        <span className="text-[var(--tx)]">
          {verifySent ? "Verification link sent to your email inbox." : "Verify your email to ensure uninterrupted instructor access."}
        </span>
        {!verifySent && <button type="button" onClick={async () => {
          const ok = await sendVerification();
          if (ok) setVerifySent(true);
        }} className="rounded-lg bg-[var(--ac)] px-3 py-1.5 text-xs font-semibold text-white">
          Send Link
        </button>}
      </div>}

      <div className="flex flex-wrap items-center gap-2 pt-2">
        <Link to="/teacher/profile" className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3.5 py-2 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)]">
          <User className="h-3.5 w-3.5" />
          Edit My Profile
        </Link>
        <button type="button" onClick={async () => {
          await signOut();
          navigate("/");
        }} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--pr)]/30 bg-[var(--pr)]/10 px-3.5 py-2 text-xs font-semibold text-[var(--pr)] hover:opacity-90">
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </section>
  </div>;
}
