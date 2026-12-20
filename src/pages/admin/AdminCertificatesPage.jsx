import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Award, Loader2, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { CATALOG_COURSES } from "../../data/catalog";
import { useAuth } from "../../context/AuthContext";
import { fetchAllUsers } from "../../services/lmsService";
import { deleteCertificateRecord, fetchAllCertificates, issueCertificateRecord, logAdminActivity, updateCertificateStatus } from "../../services/adminExtendedService";
export function AdminCertificatesPage() {
  const { user, profile } = useAuth();
  const [certs, setCerts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [form, setForm] = useState({
    studentId: "",
    courseId: CATALOG_COURSES[0].id,
    completionPercent: "100"
  });
  useEffect(() => {
    let active = true;
    Promise.all([fetchAllCertificates(), fetchAllUsers().catch(() => [])]).then(([certList, userList]) => {
      if (!active) return;
      setCerts(certList);
      setUsers(userList);
      if (userList[0]) {
        setForm((prev) => ({
          ...prev,
          studentId: userList[0].uid
        }));
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);
  const handleIssue = async (e) => {
    e.preventDefault();
    const student = users.find((u) => u.uid === form.studentId);
    const course = CATALOG_COURSES.find((c) => c.id === form.courseId);
    if (!student || !course) return;
    setSaving(true);
    setFeedback(null);
    try {
      const created = await issueCertificateRecord({
        studentId: student.uid,
        studentName: student.displayName,
        courseId: course.id,
        courseTitle: course.title,
        track: course.track,
        completionPercent: Math.min(100, Math.max(0, Number(form.completionPercent) || 100)),
        source: "manual"
      });
      setCerts((prev) => [created, ...prev]);
      setModalOpen(false);
      setFeedback({
        type: "ok",
        text: `Issued certificate ${created.certificateCode}.`
      });
      if (user && profile) {
        void logAdminActivity({
          actorId: user.uid,
          actorName: profile.displayName,
          action: "Issued certificate",
          entityType: "certificate",
          entityLabel: `${student.displayName} — ${course.title}`
        });
      }
    } catch {
      setFeedback({
        type: "err",
        text: "Failed to issue certificate."
      });
    } finally {
      setSaving(false);
    }
  };
  const handleToggleStatus = async (cert) => {
    setBusyId(cert.id);
    const next = cert.status === "issued" ? "revoked" : "issued";
    try {
      await updateCertificateStatus(cert.id, next);
      setCerts((prev) => prev.map((c) => c.id === cert.id ? {
        ...c,
        status: next
      } : c));
    } finally {
      setBusyId(null);
    }
  };
  const handleDelete = async (id) => {
    setBusyId(id);
    try {
      await deleteCertificateRecord(id);
      setCerts((prev) => prev.filter((c) => c.id !== id));
      setFeedback({
        type: "ok",
        text: "Certificate deleted."
      });
    } finally {
      setBusyId(null);
    }
  };
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
          Certificate Management
        </h1>
        <p className="mt-1 text-sm text-[var(--mu)]">
          Issue, revoke, and audit student course completion certificates.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Link to="/admin/certificates/automation" className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-3.5 py-2 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)]">
          Automated Rules
        </Link>
        <button type="button" onClick={() => setModalOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
          <Plus className="h-4 w-4" />
          Issue Certificate
        </button>
      </div>
    </div>

    {feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
      {feedback.text}
    </div>}

    {loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
      <Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
      Loading certificates…
    </div> : certs.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
      <Award className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
      <p className="text-sm font-semibold text-[var(--tx)]">No certificates issued yet</p>
    </div> : <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
      <table className="w-full min-w-[740px] text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
            <th className="px-5 py-3.5">Code</th>
            <th className="px-4 py-3.5">Student</th>
            <th className="px-4 py-3.5">Course</th>
            <th className="px-4 py-3.5 text-center">Source</th>
            <th className="px-4 py-3.5 text-center">Status</th>
            <th className="px-5 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--bd)]">
          {certs.map((c) => <tr key={c.id} className="hover:bg-[var(--bg)]/50">
            <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[var(--ac)]">
              {c.certificateCode}
            </td>
            <td className="px-4 py-3.5 font-semibold text-[var(--tx)]">{c.studentName}</td>
            <td className="px-4 py-3.5 text-xs text-[var(--mu)]">
              {c.courseTitle} ({c.completionPercent}%)
            </td>
            <td className="px-4 py-3.5 text-center text-xs capitalize text-[var(--mu)]">
              {c.source}
            </td>
            <td className="px-4 py-3.5 text-center">
              <span className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${c.status === "issued" ? "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]" : "border-[var(--pr)]/30 bg-[var(--pr)]/10 text-[var(--pr)]"}`}>
                {c.status}
              </span>
            </td>
            <td className="px-5 py-3.5 text-right">
              <div className="inline-flex items-center gap-1.5">
                <button type="button" disabled={busyId === c.id} onClick={() => handleToggleStatus(c)} className="inline-flex items-center gap-1 rounded-lg border border-[var(--bd)] px-2.5 py-1 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)]">
                  <RotateCcw className="h-3 w-3" />
                  {c.status === "issued" ? "Revoke" : "Restore"}
                </button>
                <button type="button" disabled={busyId === c.id} onClick={() => handleDelete(c.id)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--pr)]">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </td>
          </tr>)}
        </tbody>
      </table>
    </div>}

    {modalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/60" onClick={() => setModalOpen(false)} aria-hidden="true" />
      <form onSubmit={handleIssue} className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--bd)]">
          <h3 className="text-base font-bold text-[var(--tx)]">Issue Manual Certificate</h3>
          <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-[var(--mu)] hover:text-[var(--tx)]">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[var(--tx)] mb-1">Student</label>
            <select required value={form.studentId} onChange={(e) => setForm({
              ...form,
              studentId: e.target.value
            })} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]">
              {users.map((u) => <option key={u.uid} value={u.uid}>
                {u.displayName} ({u.email})
              </option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--tx)] mb-1">Course</label>
            <select value={form.courseId} onChange={(e) => setForm({
              ...form,
              courseId: e.target.value
            })} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]">
              {CATALOG_COURSES.map((c) => <option key={c.id} value={c.id}>
                {c.title}
              </option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--tx)] mb-1">
              Completion %
            </label>
            <input type="number" min={0} max={100} value={form.completionPercent} onChange={(e) => setForm({
              ...form,
              completionPercent: e.target.value
            })} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] tabular-nums" />
          </div>
        </div>
        <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[var(--bd)] bg-[var(--bg)]">
          <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ok)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Issue Now
          </button>
        </div>
      </form>
    </div>}
  </div>;
}
