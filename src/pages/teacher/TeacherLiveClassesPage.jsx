import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, Clock, Loader2, Plus, Trash2, Users } from "lucide-react";
import { api } from "../../api/client";
import { FormInput, SelectField } from "../../components/ui";

function defaultDateTimeLocal() {
	const d = new Date(Date.now() + 60 * 60 * 1000);
	d.setMinutes(0, 0, 0);
	const pad = (n) => String(n).padStart(2, "0");
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function TeacherLiveClassesPage() {
	const [courses, setCourses] = useState([]);
	const [batches, setBatches] = useState([]);
	const [classes, setClasses] = useState([]);
	const [loading, setLoading] = useState(true);
	const [courseId, setCourseId] = useState("");
	const [batchId, setBatchId] = useState("");
	const [title, setTitle] = useState("");
	const [startsAt, setStartsAt] = useState(defaultDateTimeLocal);
	const [duration, setDuration] = useState(60);
	const [zoomUrl, setZoomUrl] = useState("https://meet.google.com/");
	const [creating, setCreating] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		let active = true;
		Promise.all([
			api.get("/api/teacher/courses"),
			api.get("/api/teacher/batches"),
			api.get("/api/teacher/live-classes"),
		])
			.then(([cRes, bRes, lRes]) => {
				if (!active) return;
				const cList = cRes.data?.data ?? cRes.data ?? [];
				const bList = bRes.data?.data ?? bRes.data ?? [];
				const lList = lRes.data?.data ?? lRes.data ?? [];
				setCourses(Array.isArray(cList) ? cList : []);
				setBatches(Array.isArray(bList) ? bList : []);
				setClasses(Array.isArray(lList) ? lList : []);
				if (Array.isArray(cList) && cList.length > 0) {
					setCourseId(String(cList[0].id));
				}
			})
			.catch(() => {
				if (active) setError("Failed to load courses or live classes.");
			})
			.finally(() => {
				if (active) setLoading(false);
			});
		return () => {
			active = false;
		};
	}, []);

	const courseBatches = useMemo(
		() => batches.filter((b) => String(b.course_id) === String(courseId)),
		[batches, courseId],
	);

	useEffect(() => {
		if (batchId && !courseBatches.some((b) => String(b.id) === String(batchId))) {
			setBatchId("");
		}
	}, [courseBatches, batchId]);

	const handleCreate = async (e) => {
		e.preventDefault();
		if (!courseId || !title.trim()) return;
		setCreating(true);
		setError("");
		try {
			const res = await api.post("/api/teacher/live-classes", {
				course_id: Number(courseId),
				batch_id: batchId ? Number(batchId) : null,
				title: title.trim(),
				starts_at: new Date(startsAt).toISOString(),
				duration: Number(duration),
				zoom_url: zoomUrl.trim(),
			});
			const created = res.data?.data ?? res.data;
			if (created) setClasses((prev) => [created, ...prev]);
			setTitle("");
		} catch (err) {
			setError(err?.response?.data?.message || "Failed to schedule live class.");
		} finally {
			setCreating(false);
		}
	};

	const handleStatus = async (id, status) => {
		try {
			const res = await api.patch(`/api/teacher/live-classes/${id}`, { status });
			const updated = res.data?.data ?? res.data;
			setClasses((prev) => prev.map((c) => (c.id === id ? (updated || { ...c, status }) : c)));
		} catch (err) {
			setError(err?.response?.data?.message || "Failed to update status.");
		}
	};

	const handleDelete = async (id) => {
		try {
			await api.delete(`/api/teacher/live-classes/${id}`);
			setClasses((prev) => prev.filter((c) => c.id !== id));
		} catch (err) {
			setError(err?.response?.data?.message || "Failed to delete live class.");
		}
	};

	return (
		<div className="space-y-8">
			<div>
				<h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
					Manage Live Classes
				</h1>
				<p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
					Schedule batch-wise live classes. Students can join only during the scheduled class window.
				</p>
			</div>

			{error && (
				<div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300">
					{error}
				</div>
			)}

			<form
				onSubmit={handleCreate}
				className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-6 space-y-4"
			>
				<h2 className="text-base font-bold text-slate-900 dark:text-white">
					Schedule New Batch Session
				</h2>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
					<SelectField
						value={courseId}
						onChange={setCourseId}
						searchable
						searchPlaceholder="Search course..."
						options={courses.map((c) => ({
							value: String(c.id),
							label: c.title,
						}))}
					/>
					<SelectField
						value={batchId}
						onChange={setBatchId}
						placeholder="All Batches (Optional)"
						options={[
							{ value: "", label: "All Batches (Course-wide)" },
							...courseBatches.map((b) => ({
								value: String(b.id),
								label: b.code ? `${b.name} (${b.code})` : b.name,
							})),
						]}
					/>
					<FormInput
						type="text"
						value={title}
						maxLength={140}
						required
						onChange={(e) => setTitle(e.target.value)}
						placeholder="Session topic (e.g. HTML Forms & Tables)"
					/>
					<FormInput
						type="datetime-local"
						value={startsAt}
						required
						onChange={(e) => setStartsAt(e.target.value)}
					/>
					<FormInput
						type="number"
						min={15}
						max={480}
						value={duration}
						onChange={(e) => setDuration(Number(e.target.value))}
						placeholder="Duration (minutes)"
					/>
					<FormInput
						type="url"
						required
						value={zoomUrl}
						onChange={(e) => setZoomUrl(e.target.value)}
						placeholder="https://meet.google.com/... or https://zoom.us/..."
					/>
				</div>

				<button
					type="submit"
					disabled={creating || !courseId}
					className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 px-5 py-2.5 text-sm font-semibold text-white"
				>
					{creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
					Publish Live Class
				</button>
			</form>

			{loading ? (
				<div className="flex items-center gap-2 py-8 text-sm text-slate-500">
					<Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
					Loading classes…
				</div>
			) : classes.length === 0 ? (
				<div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-8 text-center text-sm text-slate-500">
					No live classes scheduled yet.
				</div>
			) : (
				<div className="space-y-3">
					{classes.map((cls) => (
						<div
							key={cls.id}
							className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-4"
						>
							<div className="space-y-1">
								<div className="flex flex-wrap items-center gap-2">
									<p className="text-sm font-bold text-slate-900 dark:text-white">
										{cls.title}
									</p>
									{cls.batch?.name && (
										<span className="rounded-md bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
											{cls.batch.name}
										</span>
									)}
								</div>
								<p className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
									<span>{cls.course?.title}</span>
									<span className="inline-flex items-center gap-1">
										<Calendar className="h-3.5 w-3.5" />
										{new Date(cls.starts_at).toLocaleString()}
									</span>
									<span className="inline-flex items-center gap-1">
										<Clock className="h-3.5 w-3.5" />
										{cls.duration} min
									</span>
								</p>
							</div>
							<div className="flex flex-wrap items-center gap-2">
								{["scheduled", "live", "completed"].map((st) => (
									<button
										key={st}
										onClick={() => handleStatus(cls.id, st)}
										className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
											cls.status === st
												? st === "live"
													? "bg-red-600 text-white"
													: "bg-indigo-600 text-white"
												: "bg-slate-100 dark:bg-[#182246] text-slate-600 dark:text-slate-300"
										}`}
									>
										{st}
									</button>
								))}
								<Link
									to={`/teacher/attendance?classId=${cls.id}`}
									className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#182246]"
								>
									<Users className="h-3.5 w-3.5" />
									Attendance
								</Link>
								<button
									onClick={() => handleDelete(cls.id)}
									className="rounded-lg p-1.5 text-slate-400 hover:text-red-600"
									title="Delete class"
								>
									<Trash2 className="h-4 w-4" />
								</button>
							</div>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
