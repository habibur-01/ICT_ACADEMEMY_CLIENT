import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, FileText, Loader2, Pencil, PlayCircle, Plus, Trash2, Video, X } from "lucide-react";
import { createCourseLesson, deleteCourseLesson, fetchCourseLessons, fetchCourseModules, fetchManagedCourses, updateCourseLesson } from "../../services/lmsService";
import { SelectField } from "../../components/ui";
export function AdminLessonsPage() {
	const [lessons, setLessons] = useState([]);
	const [modules, setModules] = useState([]);
	const [managedCourses, setManagedCourses] = useState([]);
	const [courseFilter, setCourseFilter] = useState("all");
	const [moduleFilter, setModuleFilter] = useState("all");
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [busyId, setBusyId] = useState(null);
	const [confirmDeleteId, setConfirmDeleteId] = useState(null);
	const [feedback, setFeedback] = useState(null);
	const [modalOpen, setModalOpen] = useState(false);
	const [editingId, setEditingId] = useState(null);
	const [form, setForm] = useState({
		courseId: "",
		moduleId: "",
		title: "",
		type: "video",
		durationMinutes: "30",
		order: "1",
		contentUrl: "",
		summary: "",
		isFreePreview: false,
		isPublished: true
	});
	useEffect(() => {
		let active = true;
		Promise.all([
			fetchCourseLessons(),
			fetchCourseModules(),
			fetchManagedCourses().catch(() => [])
		]).then(([lessonList, modList, courseList]) => {
			if (!active) return;
			setLessons(lessonList);
			setModules(modList);
			setManagedCourses(courseList);
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const allCourseOptions = useMemo(() => managedCourses.map((c) => ({
		id: String(c.id),
		title: c.title
	})), [managedCourses]);
	const courseTitleMap = useMemo(() => new Map(allCourseOptions.map((c) => [c.id, c.title])), [allCourseOptions]);
	const availableModulesForForm = useMemo(() => modules.filter((m) => m.courseId === form.courseId), [modules, form.courseId]);
	const filterModuleOptions = useMemo(
		() => (courseFilter === "all" ? modules : modules.filter((m) => m.courseId === courseFilter)),
		[modules, courseFilter]
	);
	const filteredLessons = useMemo(
		() =>
			lessons.filter(
				(l) =>
					(courseFilter === "all" || l.courseId === courseFilter) &&
					(moduleFilter === "all" || String(l.moduleId) === String(moduleFilter))
			),
		[lessons, courseFilter, moduleFilter]
	);
	const openCreate = () => {
		const defaultCourseId = courseFilter !== "all" ? courseFilter : allCourseOptions[0]?.id ?? "";
		const firstMod =
			moduleFilter !== "all"
				? modules.find((m) => String(m.id) === String(moduleFilter))
				: modules.find((m) => m.courseId === defaultCourseId);
		setEditingId(null);
		setForm({
			courseId: defaultCourseId,
			moduleId: firstMod?.id ?? "",
			title: "",
			type: "video",
			durationMinutes: "30",
			order: String(lessons.filter((l) => l.courseId === defaultCourseId).length + 1),
			contentUrl: "",
			summary: "",
			isFreePreview: false,
			isPublished: true
		});
		setModalOpen(true);
	};
	const openEdit = (lesson) => {
		setEditingId(lesson.id);
		setForm({
			courseId: lesson.courseId,
			moduleId: lesson.moduleId,
			title: lesson.title,
			type: lesson.type,
			durationMinutes: String(lesson.durationMinutes),
			order: String(lesson.order),
			contentUrl: lesson.contentUrl,
			summary: lesson.summary,
			isFreePreview: lesson.isFreePreview,
			isPublished: lesson.isPublished
		});
		setModalOpen(true);
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		const title = form.title.trim();
		if (title.length < 2) {
			setFeedback({
				type: "err",
				text: "Lesson title must be at least 2 characters."
			});
			return;
		}
		const chosenMod = modules.find((m) => String(m.id) === String(form.moduleId));
		if (!chosenMod) {
			setFeedback({
				type: "err",
				text: "Please select or create a module for this course first."
			});
			return;
		}
		const moduleId = chosenMod.id;
		const moduleTitle = chosenMod.title;
		const payload = {
			courseId: form.courseId,
			moduleId,
			moduleTitle,
			title,
			type: form.type,
			durationMinutes: Math.max(1, Number(form.durationMinutes) || 15),
			order: Math.max(1, Number(form.order) || 1),
			contentUrl: form.contentUrl.trim(),
			summary: form.summary.trim(),
			isFreePreview: form.isFreePreview,
			isPublished: form.isPublished
		};
		setSaving(true);
		setFeedback(null);
		try {
			if (editingId) {
				await updateCourseLesson(editingId, payload);
				setLessons((prev) => prev.map((l) => l.id === editingId ? {
					...l,
					...payload
				} : l).sort((a, b) => a.order - b.order));
				setFeedback({
					type: "ok",
					text: `Updated lesson "${title}".`
				});
			} else {
				const created = await createCourseLesson(payload);
				setLessons((prev) => [...prev, created].sort((a, b) => a.order - b.order));
				setFeedback({
					type: "ok",
					text: `Created lesson "${title}".`
				});
			}
			setModalOpen(false);
		} catch (err) {
			setFeedback({
				type: "err",
				text: err?.response?.data?.message || err?.message || "Failed to save lesson. Please check fields and retry."
			});
		} finally {
			setSaving(false);
		}
	};
	const handleTogglePublish = async (lesson) => {
		setBusyId(lesson.id);
		try {
			const next = !lesson.isPublished;
			await updateCourseLesson(lesson.id, {
				courseId: lesson.courseId,
				moduleId: lesson.moduleId,
				moduleTitle: lesson.moduleTitle,
				title: lesson.title,
				type: lesson.type,
				durationMinutes: lesson.durationMinutes,
				order: lesson.order,
				contentUrl: lesson.contentUrl,
				summary: lesson.summary,
				isFreePreview: lesson.isFreePreview,
				isPublished: next
			});
			setLessons((prev) => prev.map((l) => l.id === lesson.id ? {
				...l,
				isPublished: next
			} : l));
			setFeedback({
				type: "ok",
				text: `Lesson "${lesson.title}" is now ${next ? "Published" : "Draft"}.`
			});
		} finally {
			setBusyId(null);
		}
	};
	const handleDelete = async (lesson) => {
		setBusyId(lesson.id);
		try {
			await deleteCourseLesson(lesson.id);
			setLessons((prev) => prev.filter((l) => l.id !== lesson.id));
			setConfirmDeleteId(null);
			setFeedback({
				type: "ok",
				text: `Deleted lesson "${lesson.title}".`
			});
		} finally {
			setBusyId(null);
		}
	};
	const renderIcon = (type) => {
		if (type === "live") return <Video className="h-3.5 w-3.5 text-[var(--pr)]" />;
		if (type === "note") return <FileText className="h-3.5 w-3.5 text-[var(--ok)]" />;
		return <PlayCircle className="h-3.5 w-3.5 text-[var(--ac)]" />;
	};
	return <div className="space-y-6">
		<div className="flex flex-wrap items-end justify-between gap-4">
			<div>
				<h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
					Course Lessons
				</h1>
				<p className="mt-1 text-sm text-[var(--mu)]">
					Manage video lectures, live class links, and study notes attached to each module.
				</p>
			</div>

			<div className="flex flex-wrap items-center gap-2">
				<SelectField
					value={courseFilter}
					onChange={(val) => {
						setCourseFilter(val);
						setModuleFilter("all");
					}}
					searchable
					searchPlaceholder="Search course..."
					aria-label="Filter by course"
					className="min-w-[200px]"
					buttonClassName="py-2 text-xs font-semibold"
					options={[
						{ value: "all", label: "All Courses" },
						...allCourseOptions.map((c) => ({ value: c.id, label: c.title })),
					]}
				/>
				<SelectField
					value={moduleFilter}
					onChange={setModuleFilter}
					searchable
					searchPlaceholder="Search module..."
					aria-label="Filter by module"
					className="min-w-[200px]"
					buttonClassName="py-2 text-xs font-semibold"
					options={[
						{ value: "all", label: "All Modules" },
						...filterModuleOptions.map((m) => ({
							value: m.id,
							label: `${m.title}`,
						})),
					]}
				/>
				<button type="button" onClick={openCreate} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
					<Plus className="h-4 w-4" />
					New Lesson
				</button>
			</div>
		</div>

		{feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
			{feedback.text}
		</div>}

		{loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
			<Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
			Loading lessons…
		</div> : filteredLessons.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
			<PlayCircle className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
			<p className="text-sm font-semibold text-[var(--tx)]">No lessons added yet</p>
			<p className="mt-1 text-xs text-[var(--mu)]">
				Click “New Lesson” to add a lecture, live session, or PDF/note lesson.
			</p>
		</div> : <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
			<table className="w-full min-w-[760px] text-left text-sm">
				<thead>
					<tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
						<th className="px-5 py-3.5">#</th>
						<th className="px-4 py-3.5">Lesson</th>
						<th className="px-4 py-3.5">Course / Module</th>
						<th className="px-4 py-3.5">Type</th>
						<th className="px-4 py-3.5 text-right">Duration</th>
						<th className="px-4 py-3.5 text-center">Status</th>
						<th className="px-5 py-3.5 text-right">Actions</th>
					</tr>
				</thead>
				<tbody className="divide-y divide-[var(--bd)]">
					{filteredLessons.map((lesson) => <tr key={lesson.id} className="hover:bg-[var(--bg)]/50">
						<td className="px-5 py-3.5 text-xs font-bold text-[var(--mu)] tabular-nums">
							{lesson.order}
						</td>
						<td className="px-4 py-3.5">
							<p className="font-semibold text-[var(--tx)]">{lesson.title}</p>
							<p className="text-[11px] text-[var(--mu)]">
								{lesson.isFreePreview ? "Free Preview · " : ""}
								{lesson.summary || "No summary"}
							</p>
						</td>
						<td className="px-4 py-3.5 text-xs text-[var(--mu)]">
							<span className="font-semibold text-[var(--tx)]">
								{courseTitleMap.get(lesson.courseId) ?? lesson.courseId}
							</span>
							<span className="block text-[11px]">{lesson.moduleTitle}</span>
						</td>
						<td className="px-4 py-3.5">
							<span className="inline-flex items-center gap-1.5 text-xs font-semibold capitalize text-[var(--tx)]">
								{renderIcon(lesson.type)}
								{lesson.type}
							</span>
						</td>
						<td className="px-4 py-3.5 text-right text-xs text-[var(--mu)] tabular-nums">
							{lesson.durationMinutes} min
						</td>
						<td className="px-4 py-3.5 text-center">
							<span className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${lesson.isPublished ? "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]" : "border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)]"}`}>
								{lesson.isPublished ? "Published" : "Draft"}
							</span>
						</td>
						<td className="px-5 py-3.5 text-right">
							<div className="inline-flex items-center gap-1.5">
								<button type="button" disabled={busyId === lesson.id} onClick={() => handleTogglePublish(lesson)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--ac)]">
									{lesson.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
								</button>
								<button type="button" onClick={() => openEdit(lesson)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--tx)]">
									<Pencil className="h-3.5 w-3.5" />
								</button>
								{confirmDeleteId === lesson.id ? <div className="inline-flex items-center gap-1">
									<button type="button" disabled={busyId === lesson.id} onClick={() => handleDelete(lesson)} className="rounded bg-[var(--pr)] px-2 py-1 text-[10px] font-bold text-white">
										Delete
									</button>
									<button type="button" onClick={() => setConfirmDeleteId(null)} className="rounded border border-[var(--bd)] px-1.5 py-1 text-[10px] text-[var(--mu)]">
										No
									</button>
								</div> : <button type="button" onClick={() => setConfirmDeleteId(lesson.id)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--pr)]">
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
						{editingId ? "Edit Lesson" : "Create Lesson"}
					</h3>
					<button type="button" onClick={() => setModalOpen(false)} className="p-1 text-[var(--mu)] hover:text-[var(--tx)]">
						<X className="h-4 w-4" />
					</button>
				</div>
				<div className="p-5 space-y-3.5 max-h-[70vh] overflow-y-auto">
					<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
						<SelectField
							label="Course"
							labelClassName="text-xs font-semibold text-[var(--tx)]"
							searchable
							searchPlaceholder="Search course..."
							disabled={Boolean(editingId)}
							value={form.courseId}
							onChange={(nextCourseId) => {
								const firstMod = modules.find((m) => m.courseId === nextCourseId);
								setForm({
									...form,
									courseId: nextCourseId,
									moduleId: firstMod?.id ?? ""
								});
							}}
							options={allCourseOptions.map((c) => ({ value: c.id, label: c.title }))}
						/>
						<SelectField
							label="Module"
							labelClassName="text-xs font-semibold text-[var(--tx)]"
							searchable
							searchPlaceholder="Search module..."
							disabled={Boolean(editingId) || availableModulesForForm.length === 0}
							placeholder={availableModulesForForm.length === 0 ? "No modules in this course" : "Select a module"}
							value={form.moduleId}
							onChange={(val) => setForm({ ...form, moduleId: val })}
							options={availableModulesForForm.map((m) => ({
								value: m.id,
								label: `Module ${m.order}: ${m.title}`,
							}))}
						/>
					</div>

					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Lesson Title
						</label>
						<input required value={form.title} onChange={(e) => setForm({
							...form,
							title: e.target.value
						})} placeholder="e.g., Binary to Hexadecimal Shortcut Class" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
					</div>

					<div className="grid grid-cols-3 gap-3">
						<SelectField
							label="Type"
							labelClassName="text-xs font-semibold text-[var(--tx)]"
							value={form.type}
							onChange={(val) => setForm({ ...form, type: val })}
							options={[
								{ value: "video", label: "Video" },
								{ value: "live", label: "Live" },
								{ value: "note", label: "Note" },
							]}
						/>
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
								Duration (min)
							</label>
							<input type="number" min={1} max={600} value={form.durationMinutes} onChange={(e) => setForm({
								...form,
								durationMinutes: e.target.value
							})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] tabular-nums" />
						</div>
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">Order</label>
							<input type="number" min={1} max={500} value={form.order} onChange={(e) => setForm({
								...form,
								order: e.target.value
							})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] tabular-nums" />
						</div>
					</div>

					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Video / Meeting / Resource URL
						</label>
						<input value={form.contentUrl} onChange={(e) => setForm({
							...form,
							contentUrl: e.target.value
						})} placeholder="https://…" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
					</div>

					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">Summary</label>
						<textarea rows={2} value={form.summary} onChange={(e) => setForm({
							...form,
							summary: e.target.value
						})} placeholder="Key exam topics covered in this lesson…" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
					</div>

					<div className="flex flex-wrap items-center gap-5 pt-1">
						<label className="flex items-center gap-2 text-xs font-semibold text-[var(--tx)] cursor-pointer">
							<input type="checkbox" checked={form.isFreePreview} onChange={(e) => setForm({
								...form,
								isFreePreview: e.target.checked
							})} className="rounded border-[var(--bd)]" />
							Free Preview
						</label>
						<label className="flex items-center gap-2 text-xs font-semibold text-[var(--tx)] cursor-pointer">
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
						{editingId ? "Save Changes" : "Create Lesson"}
					</button>
				</div>
			</form>
		</div>}
	</div>;
}
