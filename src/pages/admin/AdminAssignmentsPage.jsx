import { useEffect, useState } from "react";
import { Eye, EyeOff, FileCheck2, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { CATALOG_COURSES } from "../../data/catalog";
import { useAuth } from "../../context/AuthContext";
import { createAssignment, deleteAssignment, fetchAssignments, logAdminActivity, updateAssignment } from "../../services/adminExtendedService";
const DEFAULT_FORM = {
	courseId: CATALOG_COURSES[0].id,
	track: CATALOG_COURSES[0].track,
	title: "",
	instructions: "",
	dueDate: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10),
	totalMarks: "20",
	isPublished: true
};
export function AdminAssignmentsPage() {
	const { user, profile } = useAuth();
	const [items, setItems] = useState([]);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [busyId, setBusyId] = useState(null);
	const [confirmDeleteId, setConfirmDeleteId] = useState(null);
	const [feedback, setFeedback] = useState(null);
	const [modalOpen, setModalOpen] = useState(false);
	const [editingId, setEditingId] = useState(null);
	const [form, setForm] = useState(DEFAULT_FORM);
	useEffect(() => {
		let active = true;
		fetchAssignments().then((list) => {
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
			courseId: item.courseId,
			track: item.track,
			title: item.title,
			instructions: item.instructions,
			dueDate: item.dueDate,
			totalMarks: String(item.totalMarks),
			isPublished: item.isPublished
		});
		setModalOpen(true);
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!user || !profile) return;
		const course = CATALOG_COURSES.find((c) => c.id === form.courseId) ?? CATALOG_COURSES[0];
		const basePayload = {
			courseId: course.id,
			courseTitle: course.title,
			track: form.track,
			title: form.title.trim(),
			instructions: form.instructions.trim(),
			dueDate: form.dueDate,
			totalMarks: Math.max(1, Number(form.totalMarks) || 20),
			isPublished: form.isPublished
		};
		setSaving(true);
		setFeedback(null);
		try {
			if (editingId) {
				await updateAssignment(editingId, basePayload);
				setItems((prev) => prev.map((a) => a.id === editingId ? {
					...a,
					...basePayload
				} : a));
				setFeedback({
					type: "ok",
					text: `Updated assignment "${basePayload.title}".`
				});
			} else {
				const created = await createAssignment({
					...basePayload,
					createdById: user.uid
				});
				setItems((prev) => [created, ...prev]);
				setFeedback({
					type: "ok",
					text: `Created assignment "${basePayload.title}".`
				});
				void logAdminActivity({
					actorId: user.uid,
					actorName: profile.displayName,
					action: "Created assignment",
					entityType: "assignment",
					entityLabel: basePayload.title
				});
			}
			setModalOpen(false);
		} catch {
			setFeedback({
				type: "err",
				text: "Failed to save assignment."
			});
		} finally {
			setSaving(false);
		}
	};
	const handleToggle = async (item) => {
		setBusyId(item.id);
		try {
			const next = !item.isPublished;
			await updateAssignment(item.id, {
				courseId: item.courseId,
				courseTitle: item.courseTitle,
				track: item.track,
				title: item.title,
				instructions: item.instructions,
				dueDate: item.dueDate,
				totalMarks: item.totalMarks,
				isPublished: next
			});
			setItems((prev) => prev.map((a) => a.id === item.id ? {
				...a,
				isPublished: next
			} : a));
		} finally {
			setBusyId(null);
		}
	};
	const handleDelete = async (item) => {
		setBusyId(item.id);
		try {
			await deleteAssignment(item.id);
			setItems((prev) => prev.filter((a) => a.id !== item.id));
			setConfirmDeleteId(null);
			setFeedback({
				type: "ok",
				text: `Deleted assignment "${item.title}".`
			});
		} finally {
			setBusyId(null);
		}
	};
	return <div className="space-y-6">
		<div className="flex flex-wrap items-end justify-between gap-4">
			<div>
				<h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
					Assignment Management
				</h1>
				<p className="mt-1 text-sm text-[var(--mu)]">
					Create practical tasks, HTML/C coding homework, and due dates across courses.
				</p>
			</div>

			<button type="button" onClick={openCreate} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
				<Plus className="h-4 w-4" />
				New Assignment
			</button>
		</div>

		{feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
			{feedback.text}
		</div>}

		{loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
			<Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
			Loading assignments…
		</div> : items.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
			<FileCheck2 className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
			<p className="text-sm font-semibold text-[var(--tx)]">No assignments created yet</p>
		</div> : <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
			<table className="w-full min-w-[740px] text-left text-sm">
				<thead>
					<tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
						<th className="px-5 py-3.5">Assignment</th>
						<th className="px-4 py-3.5">Course / Track</th>
						<th className="px-4 py-3.5">Due Date</th>
						<th className="px-4 py-3.5 text-right">Marks</th>
						<th className="px-4 py-3.5 text-center">Status</th>
						<th className="px-5 py-3.5 text-right">Actions</th>
					</tr>
				</thead>
				<tbody className="divide-y divide-[var(--bd)]">
					{items.map((item) => <tr key={item.id} className="hover:bg-[var(--bg)]/50">
						<td className="px-5 py-3.5">
							<p className="font-semibold text-[var(--tx)]">{item.title}</p>
							<p className="text-[11px] text-[var(--mu)] line-clamp-1">
								{item.instructions}
							</p>
						</td>
						<td className="px-4 py-3.5 text-xs text-[var(--mu)]">
							{item.courseTitle} ({item.track})
						</td>
						<td className="px-4 py-3.5 text-xs text-[var(--tx)] tabular-nums">
							{item.dueDate}
						</td>
						<td className="px-4 py-3.5 text-right text-xs font-bold text-[var(--tx)] tabular-nums">
							{item.totalMarks}
						</td>
						<td className="px-4 py-3.5 text-center">
							<span className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${item.isPublished ? "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]" : "border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)]"}`}>
								{item.isPublished ? "Published" : "Draft"}
							</span>
						</td>
						<td className="px-5 py-3.5 text-right">
							<div className="inline-flex items-center gap-1.5">
								<button type="button" disabled={busyId === item.id} onClick={() => handleToggle(item)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--ac)]">
									{item.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
								</button>
								<button type="button" onClick={() => openEdit(item)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--tx)]">
									<Pencil className="h-3.5 w-3.5" />
								</button>
								{confirmDeleteId === item.id ? <div className="inline-flex items-center gap-1">
									<button type="button" onClick={() => handleDelete(item)} className="rounded bg-[var(--pr)] px-2 py-1 text-[10px] font-bold text-white">
										Delete
									</button>
									<button type="button" onClick={() => setConfirmDeleteId(null)} className="rounded border border-[var(--bd)] px-1.5 py-1 text-[10px] text-[var(--mu)]">
										No
									</button>
								</div> : <button type="button" onClick={() => setConfirmDeleteId(item.id)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--pr)]">
									<Trash2 className="h-3.5 w-3.5" />
								</button>}
							</div>
						</td>
					</tr>)}
				</tbody>
			</table>
		</div>}

		{modalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			<div className="fixed inset-0 bg-slate-950/60" onClick={() => setModalOpen(false)} aria-hidden="true" />
			<form onSubmit={handleSubmit} className="relative z-10 w-full max-w-lg rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl overflow-hidden">
				<div className="flex items-center justify-between px-5 py-4 border-b border-[var(--bd)]">
					<h3 className="text-base font-bold text-[var(--tx)]">
						{editingId ? "Edit Assignment" : "Create Assignment"}
					</h3>
					<button type="button" onClick={() => setModalOpen(false)} className="p-1 text-[var(--mu)] hover:text-[var(--tx)]">
						<X className="h-4 w-4" />
					</button>
				</div>
				<div className="p-5 space-y-3.5">
					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">Title</label>
						<input required value={form.title} onChange={(e) => setForm({
							...form,
							title: e.target.value
						})} placeholder="e.g., HTML Table Layout Practical" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
					</div>
					<div className="grid grid-cols-2 gap-3">
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">Course</label>
							<select value={form.courseId} onChange={(e) => {
								const c = CATALOG_COURSES.find((x) => x.id === e.target.value);
								setForm({
									...form,
									courseId: e.target.value,
									track: c?.track ?? form.track
								});
							}} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]">
								{CATALOG_COURSES.map((c) => <option key={c.id} value={c.id}>
									{c.title}
								</option>)}
							</select>
						</div>
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">Track</label>
							<select value={form.track} onChange={(e) => setForm({
								...form,
								track: e.target.value
							})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]">
								<option value="SSC">SSC</option>
								<option value="HSC">HSC</option>
								<option value="Admission">Admission</option>
							</select>
						</div>
					</div>
					<div className="grid grid-cols-2 gap-3">
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
								Due Date
							</label>
							<input type="date" required value={form.dueDate} onChange={(e) => setForm({
								...form,
								dueDate: e.target.value
							})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
						</div>
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
								Total Marks
							</label>
							<input type="number" min={1} max={500} value={form.totalMarks} onChange={(e) => setForm({
								...form,
								totalMarks: e.target.value
							})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] tabular-nums" />
						</div>
					</div>
					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Instructions
						</label>
						<textarea rows={3} value={form.instructions} onChange={(e) => setForm({
							...form,
							instructions: e.target.value
						})} placeholder="Describe task requirements and submission format…" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
					</div>
					<label className="flex items-center gap-2 text-xs font-semibold text-[var(--tx)] cursor-pointer">
						<input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({
							...form,
							isPublished: e.target.checked
						})} className="rounded border-[var(--bd)]" />
						Published
					</label>
				</div>
				<div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[var(--bd)] bg-[var(--bg)]">
					<button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]">
						Cancel
					</button>
					<button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
						{saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
						{editingId ? "Save Changes" : "Create Assignment"}
					</button>
				</div>
			</form>
		</div>}
	</div>;
}
