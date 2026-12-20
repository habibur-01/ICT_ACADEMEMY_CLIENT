import { useEffect, useState } from "react";
import { Eye, EyeOff, Loader2, Megaphone, Pencil, Plus, Trash2, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { createAnnouncement, deleteAnnouncement, fetchAnnouncements, logAdminActivity, updateAnnouncement } from "../../services/adminExtendedService";
const DEFAULT_FORM = {
	title: "",
	message: "",
	audience: "all",
	priority: "normal",
	isActive: true
};
export function AdminAnnouncementsPage() {
	const { user, profile } = useAuth();
	const [items, setItems] = useState([]);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [modalOpen, setModalOpen] = useState(false);
	const [editingId, setEditingId] = useState(null);
	const [form, setForm] = useState(DEFAULT_FORM);
	const [feedback, setFeedback] = useState(null);
	useEffect(() => {
		let active = true;
		fetchAnnouncements().then((list) => {
			if (active) setItems(list);
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const openCreate = () => {
		setEditingId(null);
		setForm(DEFAULT_FORM);
		setModalOpen(true);
	};
	const openEdit = (item) => {
		setEditingId(item.id);
		setForm({
			title: item.title,
			message: item.message,
			audience: item.audience,
			priority: item.priority,
			isActive: item.isActive
		});
		setModalOpen(true);
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!user || !profile) return;
		setSaving(true);
		setFeedback(null);
		try {
			if (editingId) {
				await updateAnnouncement(editingId, form);
				setItems((prev) => prev.map((a) => a.id === editingId ? {
					...a,
					...form
				} : a));
				setFeedback({
					type: "ok",
					text: "Announcement updated."
				});
			} else {
				const created = await createAnnouncement({
					...form,
					createdById: user.uid
				});
				setItems((prev) => [created, ...prev]);
				setFeedback({
					type: "ok",
					text: "Announcement published."
				});
				void logAdminActivity({
					actorId: user.uid,
					actorName: profile.displayName,
					action: "Published announcement",
					entityType: "announcement",
					entityLabel: form.title
				});
			}
			setModalOpen(false);
		} catch {
			setFeedback({
				type: "err",
				text: "Could not save announcement."
			});
		} finally {
			setSaving(false);
		}
	};
	const handleToggle = async (item) => {
		const next = !item.isActive;
		await updateAnnouncement(item.id, {
			title: item.title,
			message: item.message,
			audience: item.audience,
			priority: item.priority,
			isActive: next
		});
		setItems((prev) => prev.map((a) => a.id === item.id ? {
			...a,
			isActive: next
		} : a));
	};
	const handleDelete = async (id) => {
		await deleteAnnouncement(id);
		setItems((prev) => prev.filter((a) => a.id !== id));
		setFeedback({
			type: "ok",
			text: "Announcement removed."
		});
	};
	return <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">Announcements</h1>
          <p className="mt-1 text-sm text-[var(--mu)]">
            Publish notices for students, teachers, or the entire academy.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
          <Plus className="h-4 w-4" />
          New Announcement
        </button>
      </div>

      {feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
          {feedback.text}
        </div>}

      {loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
          Loading announcements…
        </div> : items.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
          <Megaphone className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[var(--tx)]">No announcements yet</p>
        </div> : <div className="space-y-3">
          {items.map((item) => <article key={item.id} className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  <span className={`rounded-md border px-2 py-0.5 capitalize ${item.priority === "urgent" ? "border-[var(--pr)]/30 bg-[var(--pr)]/10 text-[var(--pr)]" : item.priority === "important" ? "border-[var(--ac)]/30 bg-[var(--ac)]/10 text-[var(--ac)]" : "border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)]"}`}>
                    {item.priority}
                  </span>
                  <span className="text-[var(--mu)] capitalize">Audience: {item.audience}</span>
                  <span className={item.isActive ? "text-[var(--ok)]" : "text-[var(--mu)]"}>
                    {item.isActive ? "Active" : "Hidden"}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[var(--tx)]">{item.title}</h3>
                <p className="text-xs text-[var(--mu)] leading-relaxed">{item.message}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button type="button" onClick={() => handleToggle(item)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--ac)]">
                  {item.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
                <button type="button" onClick={() => openEdit(item)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--tx)]">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => handleDelete(item.id)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--pr)]">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>)}
        </div>}

      {modalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setModalOpen(false)} aria-hidden="true" />
          <form onSubmit={handleSubmit} className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--bd)]">
              <h3 className="text-base font-bold text-[var(--tx)]">
                {editingId ? "Edit Announcement" : "New Announcement"}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-[var(--mu)] hover:text-[var(--tx)]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-3.5">
              <input required value={form.title} onChange={(e) => setForm({
		...form,
		title: e.target.value
	})} placeholder="Announcement headline…" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
              <textarea required rows={4} value={form.message} onChange={(e) => setForm({
		...form,
		message: e.target.value
	})} placeholder="Write the full announcement message…" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
              <div className="grid grid-cols-2 gap-3">
                <select value={form.audience} onChange={(e) => setForm({
		...form,
		audience: e.target.value
	})} className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]">
                  <option value="all">All Users</option>
                  <option value="student">Students</option>
                  <option value="teacher">Teachers</option>
                </select>
                <select value={form.priority} onChange={(e) => setForm({
		...form,
		priority: e.target.value
	})} className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]">
                  <option value="normal">Normal</option>
                  <option value="important">Important</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-[var(--tx)] cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({
		...form,
		isActive: e.target.checked
	})} />
                Visible immediately
              </label>
            </div>
            <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[var(--bd)] bg-[var(--bg)]">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save
              </button>
            </div>
          </form>
        </div>}
    </div>;
}
