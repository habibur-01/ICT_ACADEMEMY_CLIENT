import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  KeyRound,
  Loader2,
  Mail,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../api/client";
import { FormInput, SelectField } from "../../components/ui";
import { pick } from "../../utils/image";
import { errorToast, successToast } from "../../utils/alert";

export function StudentProfilePage() {
  const { user, profile, updateProfileDetails, sendVerification } = useAuth();
  const [displayName, setDisplayName] = useState(
    profile?.displayName ?? user?.name ?? "",
  );
  const [track, setTrack] = useState(profile?.track ?? user?.track ?? "HSC");
  const [institution, setInstitution] = useState(
    profile?.institution ?? user?.institution ?? "",
  );
  const [phone, setPhone] = useState(profile?.phone ?? user?.phone ?? "");
  const [avatar, setAvatar] = useState(user?.avatar ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [verifySent, setVerifySent] = useState(false);
  const [error, setError] = useState(null);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const avatarRef = useRef(null);

  useEffect(() => {
    let active = true;
    api
      .get("/api/auth/me")
      .then((res) => {
        if (!active) return;
        const u = res.data?.user;
        if (!u) return;
        if (u.name) setDisplayName(u.name);
        if (u.track) setTrack(u.track);
        if (u.institution) setInstitution(u.institution);
        if (u.phone) setPhone(u.phone);
        if (u.avatar) setAvatar(u.avatar);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setError("Full name is required.");
      return;
    }
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      await api.patch("/api/me", {
        name: displayName.trim(),
        track,
        institution: institution.trim(),
        phone: phone.trim(),
        avatar: avatar || null,
      });
      await updateProfileDetails?.({
        displayName: displayName.trim(),
        track,
        institution: institution.trim(),
        phone: phone.trim(),
      }).catch(() => {});
      setSaved(true);
      successToast("Profile updated successfully");
    } catch (err) {
      const msg =
        err?.response?.data?.message || "Failed to save profile changes.";
      setError(msg);
      errorToast(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      errorToast("Please fill in current and new password.");
      return;
    }
    if (newPassword.length < 6) {
      errorToast("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      errorToast("New passwords do not match.");
      return;
    }
    setPwSaving(true);
    try {
      await api.patch("/api/me/password", {
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      successToast("Password updated successfully");
    } catch (err) {
      errorToast(
        err?.response?.data?.message || "Could not update password.",
      );
    } finally {
      setPwSaving(false);
    }
  };

  const initials = (displayName || profile?.email || "ST")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

  return (
    <div className="space-y-6">
      {/* Gradient Profile Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1026] via-[#1B2559] to-[#312E81] p-6 sm:p-8 text-white shadow-sm">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-indigo-400/20 blur-2xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              {avatar ? (
                <img
                  src={avatar}
                  alt={displayName}
                  className="h-20 w-20 rounded-2xl object-cover border-2 border-white/25"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/15 text-2xl font-extrabold border-2 border-white/20">
                  {initials}
                </div>
              )}
              <input
                ref={avatarRef}
                type="file"
                accept="image/*"
                hidden
                onChange={pick((img) => setAvatar(img))}
              />
              <button
                type="button"
                onClick={() => avatarRef.current?.click()}
                className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#EE3B2B] text-white shadow-md hover:bg-[#D62F20]"
                title="Change photo"
              >
                <Camera className="h-4 w-4" />
              </button>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
                  {displayName || "Student"}
                </h1>
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase">
                  {profile?.role || user?.role || "student"}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-indigo-100/80">
                <Mail className="h-3.5 w-3.5" />
                {profile?.email || user?.email}
              </p>
              <p className="mt-1 text-xs font-semibold text-amber-200">
                {track} ICT Track
              </p>
            </div>
          </div>
        </div>
      </section>

      {user && !user.emailVerified && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-amber-900 dark:text-amber-200">
            {verifySent
              ? "Verification email sent. Check your inbox and refresh after clicking the link."
              : "Your email address is not verified yet."}
          </p>
          {!verifySent && (
            <button
              type="button"
              onClick={async () => {
                const ok = await sendVerification();
                if (ok) setVerifySent(true);
              }}
              className="rounded-lg bg-[var(--ac)] px-3 py-1.5 text-xs font-semibold text-white"
            >
              Send Verification Email
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        {/* Left: Profile Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 space-y-5 lg:col-span-2"
        >
          <div className="flex items-center gap-2 border-b border-[var(--bd)] pb-4">
            <UserRound className="h-5 w-5 text-indigo-600" />
            <div>
              <h2 className="text-base font-bold text-[var(--tx)]">
                Personal Information
              </h2>
              <p className="text-xs text-[var(--mu)]">
                Update your name, study track, institution, and contact number.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormInput
              label="Full Name"
              labelClassName="text-xs font-medium text-slate-600 dark:text-slate-300"
              type="text"
              value={displayName}
              maxLength={80}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your full name"
            />

            <SelectField
              label="Primary ICT Track"
              labelClassName="text-xs font-medium text-slate-600 dark:text-slate-300"
              value={track}
              onChange={setTrack}
              options={[
                { value: "SSC", label: "SSC ICT (Class 9–10)" },
                { value: "HSC", label: "HSC ICT (2027 & 2028)" },
                { value: "Admission", label: "Admission ICT" },
              ]}
            />

            <FormInput
              label="School / College"
              labelClassName="text-xs font-medium text-slate-600 dark:text-slate-300"
              type="text"
              value={institution}
              maxLength={120}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="e.g. Dhaka College"
            />

            <FormInput
              label="Phone Number"
              labelClassName="text-xs font-medium text-slate-600 dark:text-slate-300"
              type="tel"
              value={phone}
              maxLength={24}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="017XX-XXXXXX"
            />
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}
          {saved && (
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              Profile saved successfully.
            </p>
          )}

          <div className="pt-1">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#EE3B2B] hover:bg-[#D62F20] disabled:opacity-60 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save Changes
            </button>
          </div>
        </form>

        {/* Right: Change Password */}
        <form
          onSubmit={handleChangePassword}
          className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-[var(--bd)] pb-4">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <div>
              <h2 className="text-base font-bold text-[var(--tx)]">
                Security
              </h2>
              <p className="text-xs text-[var(--mu)]">
                Change your account password
              </p>
            </div>
          </div>

          <FormInput
            label="Current Password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="••••••••"
          />
          <FormInput
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Min 6 characters"
          />
          <FormInput
            label="Confirm New Password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat new password"
          />

          <button
            type="submit"
            disabled={pwSaving}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            {pwSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <KeyRound className="h-4 w-4" />
            )}
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
