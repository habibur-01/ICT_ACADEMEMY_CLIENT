import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, Layers, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { CATALOG_COURSES } from "../../data/catalog";
import { createCourseModule, deleteCourseModule, fetchCourseModules, fetchManagedCourses, updateCourseModule } from "../../services/lmsService";
export function AdminModulesPage() {
	const [modules, setModules] = useState([]);
	const [managedCourses, setManagedCourses] = useState([]);
	const [courseFilter, setCourseFilter] = useState("all");
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [busyId, setBusyId] = useState(null);
	const [confirmDeleteId, setConfirmDeleteId] = useState(null);
	const [feedback, setFeedback] = useState(null);
	const [modalOpen, setModalOpen] = useState(false);
	const [editingId, setEditingId] = useState(null);
	const [form, setForm] = useState({
		courseId: CATALOG_COURSES[0].id,
		title: "",
		description: "",
		order: "1",
		isPublished: true
	});
	useEffect(() => {
		let active = true;
		Promise.all([fetchCourseModules(), fetchManagedCourses().catch(() => [])]).then(([modList, courseList]) => {
			if (!active) return;
			setModules(modList);
			setManagedCourses(courseList);
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const allCourseOptions = useMemo(() => {
		const core = CATALOG_COURSES.map((c) => ({
			id: c.id,
			title: c.title,
			track: c.track
		}));
		const custom = managedCourses.map((c) => ({
			id: c.id,
			title: c.title,
			track: c.track
		}));
		return [...core, ...custom];
	}, [managedCourses]);
	const filteredModules = useMemo(() => modules.filter((m) => courseFilter === "all" || m.courseId === courseFilter), [modules, courseFilter]);
	const openCreate = () => {
		const defaultCourseId = courseFilter !== "all" ? courseFilter : allCourseOptions[0]?.id ?? "";
		const existingCount = modules.filter((m) => m.courseId === defaultCourseId).length;
		setEditingId(null);
		setForm({
			courseId: defaultCourseId,
			title: "",
			description: "",
			order: String(existingCount + 1),
			isPublished: true
		});
		setModalOpen(true);
	};
	const openEdit = (mod) => {
		setEditingId(mod.id);
		setForm({
			courseId: mod.courseId,
			title: mod.title,
			description: mod.description,
			order: String(mod.order),
			isPublished: mod.isPublished
		});
		setModalOpen(true);
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		const course = allCourseOptions.find((c) => c.id === form.courseId) ?? allCourseOptions[0];
		if (!course) return;
		const title = form.title.trim();
		if (title.length < 2) {
			setFeedback({
				type: "err",
				text: "Module title must be at least 2 characters."
			});
			return;
		}
		const payload = {
			courseId: course.id,
			courseTitle: course.title,
			title,
			description: form.description.trim(),
			order: Math.max(1, Number(form.order) || 1),
			isPublished: form.isPublished
		};
		setSaving(true);
		setFeedback(null);
		try {
			if (editingId) {
				await updateCourseModule(editingId, payload);
				setModules((prev) => prev.map((m) => m.id === editingId ? {
					...m,
					...payload
				} : m).sort((a, b) => a.order - b.order));
				setFeedback({
					type: "ok",
					text: `Updated module "${title}".`
				});
			} else {
				const created = await createCourseModule(payload);
				setModules((prev) => [...prev, created].sort((a, b) => a.order - b.order));
				setFeedback({
					type: "ok",
					text: `Created module "${title}".`
				});
			}
			setModalOpen(false);
		} catch {
			setFeedback({
				type: "err",
				text: "Failed to save module."
			});
		} finally {
			setSaving(false);
		}
	};
	const handleTogglePublish = async (mod) => {
		setBusyId(mod.id);
		try {
			const next = !mod.isPublished;
			await updateCourseModule(mod.id, {
				courseId: mod.courseId,
				courseTitle: mod.courseTitle,
				title: mod.title,
				description: mod.description,
				order: mod.order,
				isPublished: next
			});
			setModules((prev) => prev.map((m) => m.id === mod.id ? {
				...m,
				isPublished: next
			} : m));
			setFeedback({
				type: "ok",
				text: `Module "${mod.title}" is now ${next ? "Published" : "Draft"}.`
			});
		} finally {
			setBusyId(null);
		}
	};
	const handleDelete = async (mod) => {
		setBusyId(mod.id);
		try {
			await deleteCourseModule(mod.id);
			setModules((prev) => prev.filter((m) => m.id !== mod.id));
			setConfirmDeleteId(null);
			setFeedback({
				type: "ok",
				text: `Deleted module "${mod.title}".`
			});
		} finally {
			setBusyId(null);
		}
	};
	return <div className="space-y-6">
		<div className="flex flex-wrap items-end justify-between gap-4">
			<div>
				<h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
					Course Modules
				</h1>
				<p className="mt-1 text-sm text-[var(--mu)]">
					Structure chapters and units for each course before attaching lessons.
				</p>
			</div>

			<div className="flex flex-wrap items-center gap-2">
				<select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} aria-label="Filter by course" className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-3 py-2 text-xs font-semibold text-[var(--tx)]">
					<option value="all">All Courses</option>
					{allCourseOptions.map((c) => <option key={c.id} value={c.id}>
						{c.title}
					</option>)}
				</select>
				<button type="button" onClick={openCreate} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
					<Plus className="h-4 w-4" />
					New Module
				</button>
			</div>
		</div>

		{feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
			{feedback.text}
		</div>}

		{loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
			<Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
			Loading modules…
		</div> : filteredModules.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
			<Layers className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
			<p className="text-sm font-semibold text-[var(--tx)]">No modules found</p>
			<p className="mt-1 text-xs text-[var(--mu)]">
				Click “New Module” to add a chapter unit to any course.
			</p>
		</div> : <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
			<table className="w-full min-w-[700px] text-left text-sm">
				<thead>
					<tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
						<th className="px-5 py-3.5">Order</th>
						<th className="px-4 py-3.5">Module</th>
						<th className="px-4 py-3.5">Course</th>
						<th className="px-4 py-3.5 text-center">Status</th>
						<th className="px-5 py-3.5 text-right">Actions</th>
					</tr>
				</thead>
				<tbody className="divide-y divide-[var(--bd)]">
					{filteredModules.map((mod) => <tr key={mod.id} className="hover:bg-[var(--bg)]/50">
						<td className="px-5 py-3.5 text-xs font-bold text-[var(--mu)] tabular-nums">
							Module {mod.order}
						</td>
						<td className="px-4 py-3.5">
							<p className="font-semibold text-[var(--tx)]">{mod.title}</p>
							{mod.description && <p className="text-[11px] text-[var(--mu)] line-clamp-1">{mod.description}</p>}
						</td>
						<td className="px-4 py-3.5 text-xs text-[var(--mu)]">{mod.courseTitle}</td>
						<td className="px-4 py-3.5 text-center">
							<span className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${mod.isPublished ? "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]" : "border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)]"}`}>
								{mod.isPublished ? "Published" : "Draft"}
							</span>
						</td>
						<td className="px-5 py-3.5 text-right">
							<div className="inline-flex items-center gap-1.5">
								<button type="button" disabled={busyId === mod.id} onClick={() => handleTogglePublish(mod)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--ac)]">
									{mod.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
								</button>
								<button type="button" onClick={() => openEdit(mod)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--tx)]">
									<Pencil className="h-3.5 w-3.5" />
								</button>
								{confirmDeleteId === mod.id ? <div className="inline-flex items-center gap-1">
									<button type="button" disabled={busyId === mod.id} onClick={() => handleDelete(mod)} className="rounded bg-[var(--pr)] px-2 py-1 text-[10px] font-bold text-white">
										Delete
									</button>
									<button type="button" onClick={() => setConfirmDeleteId(null)} className="rounded border border-[var(--bd)] px-1.5 py-1 text-[10px] text-[var(--mu)]">
										No
									</button>
								</div> : <button type="button" onClick={() => setConfirmDeleteId(mod.id)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--pr)]">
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
			<form onSubmit={handleSubmit} className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl overflow-hidden">
				<div className="flex items-center justify-between px-5 py-4 border-b border-[var(--bd)]">
					<h3 className="text-base font-bold text-[var(--tx)]">
						{editingId ? "Edit Module" : "Create Module"}
					</h3>
					<button type="button" onClick={() => setModalOpen(false)} className="p-1 text-[var(--mu)] hover:text-[var(--tx)]">
						<X className="h-4 w-4" />
					</button>
				</div>
				<div className="p-5 space-y-3.5">
					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">Course</label>
						<select value={form.courseId} onChange={(e) => setForm({
							...form,
							courseId: e.target.value
						})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]">
							{allCourseOptions.map((c) => <option key={c.id} value={c.id}>
								{c.title} ({c.track})
							</option>)}
						</select>
					</div>
					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Module Title
						</label>
						<input required value={form.title} onChange={(e) => setForm({
							...form,
							title: e.target.value
						})} placeholder="e.g., Chapter 3: Number Systems & Logic" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
					</div>
					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Description
						</label>
						<textarea rows={2} value={form.description} onChange={(e) => setForm({
							...form,
							description: e.target.value
						})} placeholder="Topics covered in this module…" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
					</div>
					<div className="grid grid-cols-2 gap-3 items-end">
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">Order</label>
							<input type="number" min={1} max={500} value={form.order} onChange={(e) => setForm({
								...form,
								order: e.target.value
							})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] tabular-nums" />
						</div>
						<label className="flex items-center gap-2 text-xs font-semibold text-[var(--tx)] pb-2.5 cursor-pointer">
							<input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({
								...form,
								isPublished: e.target.checked
							})} className="rounded border-[var(--bd)]" />
							Published
						</label>
					</div>
				</div>
				<div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[var(--bd)] bg-[var(--bg)]">
					<button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]">
						Cancel
					</button>
					<button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
						{saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
						{editingId ? "Save Changes" : "Create Module"}
					</button>
				</div>
			</form>
		</div>}
	</div>;
}
