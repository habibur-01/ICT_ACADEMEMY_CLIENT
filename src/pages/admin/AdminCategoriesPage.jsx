import { useEffect, useState } from "react";
import { Eye, EyeOff, FolderKanban, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { createCourseCategory, deleteCourseCategory, fetchCourseCategories, updateCourseCategory } from "../../services/lmsService";
const DEFAULT_FORM = {
	name: "",
	slug: "",
	description: "",
	track: "HSC",
	sortOrder: "1",
	isActive: true
};
function toSlug(input) {
	return input.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}
export function AdminCategoriesPage() {
	const [categories, setCategories] = useState([]);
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
		fetchCourseCategories().then((list) => {
			if (active) setCategories(list);
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const openCreate = () => {
		setEditingId(null);
		setForm({
			...DEFAULT_FORM,
			sortOrder: String(categories.length + 1)
		});
		setModalOpen(true);
	};
	const openEdit = (cat) => {
		setEditingId(cat.id);
		setForm({
			name: cat.name,
			slug: cat.slug,
			description: cat.description,
			track: cat.track,
			sortOrder: String(cat.sortOrder),
			isActive: cat.isActive
		});
		setModalOpen(true);
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		const name = form.name.trim();
		if (name.length < 2) {
			setFeedback({
				type: "err",
				text: "Category name must be at least 2 characters."
			});
			return;
		}
		const slug = toSlug(form.slug || name);
		const payload = {
			name,
			slug,
			description: form.description.trim(),
			track: form.track,
			sortOrder: Math.max(0, Number(form.sortOrder) || 0),
			isActive: form.isActive
		};
		setSaving(true);
		setFeedback(null);
		try {
			if (editingId) {
				await updateCourseCategory(editingId, payload);
				setCategories((prev) => prev.map((c) => c.id === editingId ? {
					...c,
					...payload
				} : c).sort((a, b) => a.sortOrder - b.sortOrder));
				setFeedback({
					type: "ok",
					text: `Updated category "${name}".`
				});
			} else {
				const created = await createCourseCategory(payload);
				setCategories((prev) => [...prev, created].sort((a, b) => a.sortOrder - b.sortOrder));
				setFeedback({
					type: "ok",
					text: `Created category "${name}".`
				});
			}
			setModalOpen(false);
		} catch {
			setFeedback({
				type: "err",
				text: "Failed to save category. Please verify inputs and retry."
			});
		} finally {
			setSaving(false);
		}
	};
	const handleToggleActive = async (cat) => {
		setBusyId(cat.id);
		setFeedback(null);
		try {
			const next = !cat.isActive;
			await updateCourseCategory(cat.id, {
				name: cat.name,
				slug: cat.slug,
				description: cat.description,
				track: cat.track,
				sortOrder: cat.sortOrder,
				isActive: next
			});
			setCategories((prev) => prev.map((c) => c.id === cat.id ? {
				...c,
				isActive: next
			} : c));
			setFeedback({
				type: "ok",
				text: `Category "${cat.name}" is now ${next ? "Active" : "Hidden"}.`
			});
		} catch {
			setFeedback({
				type: "err",
				text: "Could not update category status."
			});
		} finally {
			setBusyId(null);
		}
	};
	const handleDelete = async (cat) => {
		setBusyId(cat.id);
		setFeedback(null);
		try {
			await deleteCourseCategory(cat.id);
			setCategories((prev) => prev.filter((c) => c.id !== cat.id));
			setConfirmDeleteId(null);
			setFeedback({
				type: "ok",
				text: `Deleted category "${cat.name}".`
			});
		} catch {
			setFeedback({
				type: "err",
				text: "Could not delete category."
			});
		} finally {
			setBusyId(null);
		}
	};
	return <div className="space-y-6">
		<div className="flex flex-wrap items-end justify-between gap-4">
			<div>
				<h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
					Course Categories
				</h1>
				<p className="mt-1 text-sm text-[var(--mu)]">
					Organize courses by track, batch format, and display order.
				</p>
			</div>

			<button type="button" onClick={openCreate} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white transition-opacity">
				<Plus className="h-4 w-4" />
				New Category
			</button>
		</div>

		{feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
			{feedback.text}
		</div>}

		{loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
			<Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
			Loading categories…
		</div> : categories.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
			<FolderKanban className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
			<p className="text-sm font-semibold text-[var(--tx)]">No categories added yet</p>
			<p className="mt-1 text-xs text-[var(--mu)]">
				Create categories like Regular Batch, MCQ Exam, Crash Course, or Board Revision.
			</p>
		</div> : <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
			<table className="w-full min-w-[680px] text-left text-sm">
				<thead>
					<tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
						<th className="px-5 py-3.5">Order</th>
						<th className="px-4 py-3.5">Category</th>
						<th className="px-4 py-3.5">Slug</th>
						<th className="px-4 py-3.5">Track</th>
						<th className="px-4 py-3.5 text-center">Status</th>
						<th className="px-5 py-3.5 text-right">Actions</th>
					</tr>
				</thead>
				<tbody className="divide-y divide-[var(--bd)]">
					{categories.map((cat) => <tr key={cat.id} className="hover:bg-[var(--bg)]/50">
						<td className="px-5 py-3.5 text-xs font-bold text-[var(--mu)] tabular-nums">
							#{cat.sortOrder}
						</td>
						<td className="px-4 py-3.5">
							<p className="font-semibold text-[var(--tx)]">{cat.name}</p>
							{cat.description && <p className="text-[11px] text-[var(--mu)] line-clamp-1">{cat.description}</p>}
						</td>
						<td className="px-4 py-3.5 font-mono text-xs text-[var(--mu)]">{cat.slug}</td>
						<td className="px-4 py-3.5 text-xs font-semibold text-[var(--tx)]">{cat.track}</td>
						<td className="px-4 py-3.5 text-center">
							<span className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${cat.isActive ? "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]" : "border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)]"}`}>
								{cat.isActive ? "Active" : "Hidden"}
							</span>
						</td>
						<td className="px-5 py-3.5 text-right">
							<div className="inline-flex items-center gap-1.5">
								<button type="button" disabled={busyId === cat.id} onClick={() => handleToggleActive(cat)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--ac)]" title={cat.isActive ? "Hide" : "Activate"}>
									{cat.isActive ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
								</button>
								<button type="button" onClick={() => openEdit(cat)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--tx)]" title="Edit category">
									<Pencil className="h-3.5 w-3.5" />
								</button>
								{confirmDeleteId === cat.id ? <div className="inline-flex items-center gap-1">
									<button type="button" disabled={busyId === cat.id} onClick={() => handleDelete(cat)} className="rounded bg-[var(--pr)] px-2 py-1 text-[10px] font-bold text-white">
										Delete
									</button>
									<button type="button" onClick={() => setConfirmDeleteId(null)} className="rounded border border-[var(--bd)] px-1.5 py-1 text-[10px] text-[var(--mu)]">
										No
									</button>
								</div> : <button type="button" onClick={() => setConfirmDeleteId(cat.id)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--pr)]" title="Delete category">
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
						{editingId ? "Edit Category" : "Create Category"}
					</h3>
					<button type="button" onClick={() => setModalOpen(false)} className="p-1 text-[var(--mu)] hover:text-[var(--tx)]" aria-label="Close modal">
						<X className="h-4 w-4" />
					</button>
				</div>
				<div className="p-5 space-y-3.5">
					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Category Name
						</label>
						<input required value={form.name} onChange={(e) => setForm({
							...form,
							name: e.target.value,
							slug: editingId ? form.slug : toSlug(e.target.value)
						})} placeholder="e.g., Board Revision" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
					</div>
					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">Slug</label>
						<input required value={form.slug} onChange={(e) => setForm({
							...form,
							slug: toSlug(e.target.value)
						})} placeholder="board-revision" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm font-mono text-[var(--tx)]" />
					</div>
					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Description
						</label>
						<textarea rows={2} value={form.description} onChange={(e) => setForm({
							...form,
							description: e.target.value
						})} placeholder="Short note about courses inside this category…" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
					</div>
					<div className="grid grid-cols-2 gap-3">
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
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
								Sort Order
							</label>
							<input type="number" min={0} max={1e3} value={form.sortOrder} onChange={(e) => setForm({
								...form,
								sortOrder: e.target.value
							})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] tabular-nums" />
						</div>
					</div>
					<label className="flex items-center gap-2 text-xs font-semibold text-[var(--tx)] cursor-pointer">
						<input type="checkbox" checked={form.isActive} onChange={(e) => setForm({
							...form,
							isActive: e.target.checked
						})} className="rounded border-[var(--bd)]" />
						Active category
					</label>
				</div>
				<div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[var(--bd)] bg-[var(--bg)]">
					<button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]">
						Cancel
					</button>
					<button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
						{saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
						{editingId ? "Save Changes" : "Create Category"}
					</button>
				</div>
			</form>
		</div>}
	</div>;
}
