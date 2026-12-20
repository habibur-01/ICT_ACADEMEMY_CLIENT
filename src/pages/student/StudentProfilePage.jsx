import { useState } from "react";
import { CheckCircle2, Loader2, Save } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
export function StudentProfilePage() {
  const { user, profile, updateProfileDetails, sendVerification } = useAuth();
  const [displayName, setDisplayName] = useState(profile?.displayName ?? "");
  const [track, setTrack] = useState(profile?.track ?? "HSC");
  const [institution, setInstitution] = useState(profile?.institution ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [verifySent, setVerifySent] = useState(false);
  const [error, setError] = useState(null);
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setError("Display name is required.");
      return;
    }
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      await updateProfileDetails({
        displayName,
        track,
        institution,
        phone
      });
      setSaved(true);
    } catch {
      setError("Failed to save profile changes.");
    } finally {
      setSaving(false);
    }
  };
  return <div className="max-w-2xl space-y-6">
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
        Profile Settings
      </h1>
      <p className="mt-1 text-sm text-[var(--mu)]">
        Update your study track and contact information. Account roles are managed by Admins.
      </p>
    </div>

    {user && !user.emailVerified && <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-amber-900 dark:text-amber-200">
        {verifySent ? "Verification email sent. Check your inbox and refresh after clicking the link." : "Your email address is not verified yet."}
      </p>
      {!verifySent && <button type="button" onClick={async () => {
        const ok = await sendVerification();
        if (ok) setVerifySent(true);
      }} className="rounded-lg bg-[var(--ac)] px-3 py-1.5 text-xs font-semibold text-white">
        Send Verification Email
      </button>}
    </div>}

    <form onSubmit={handleSubmit} className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-[var(--bd)] text-xs">
        <div>
          <p className="text-[var(--mu)]">Account Email</p>
          <p className="mt-1 font-semibold text-[var(--tx)]">{profile?.email}</p>
        </div>
        <div>
          <p className="text-[var(--mu)]">Assigned RBAC Role</p>
          <p className="mt-1 font-semibold text-[var(--pr)] capitalize">
            {profile?.role}
          </p>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
          Full Name
        </label>
        <input type="text" value={displayName} maxLength={80} onChange={(e) => setDisplayName(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#182246] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white" />
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
          Primary ICT Track
        </label>
        <select value={track} onChange={(e) => setTrack(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#182246] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white">
          <option value="SSC">SSC ICT (Class 9–10)</option>
          <option value="HSC">HSC ICT (2027 & 2028)</option>
          <option value="Admission">Admission ICT</option>
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
            School / College
          </label>
          <input type="text" value={institution} maxLength={120} onChange={(e) => setInstitution(e.target.value)} placeholder="e.g. Dhaka College" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#182246] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
            Phone Number
          </label>
          <input type="tel" value={phone} maxLength={24} onChange={(e) => setPhone(e.target.value)} placeholder="017XX-XXXXXX" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#182246] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white" />
        </div>
      </div>

      {error && <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}
      {saved && <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="h-4 w-4" />
        Profile saved successfully.
      </p>}

      <div>
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] disabled:opacity-60 px-5 py-2.5 text-sm font-semibold text-white">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Changes
        </button>
      </div>
    </form>
  </div>;
}
