import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCheck, Loader2 } from "lucide-react";
import { api } from "../../api/client";
import { SelectField } from "../../components/ui";

export function TeacherAttendancePage() {
	const [searchParams] = useSearchParams();
	const [classes, setClasses] = useState([]);
	const [selectedClassId, setSelectedClassId] = useState(
		searchParams.get("classId") || "",
	);
	const [roster, setRoster] = useState([]);
	const [liveClassInfo, setLiveClassInfo] = useState(null);
	const [loadingClasses, setLoadingClasses] = useState(true);
	const [loadingRoster, setLoadingRoster] = useState(false);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		let active = true;
		api
			.get("/api/teacher/live-classes")
			.then((res) => {
				if (!active) return;
				const list = res.data?.data ?? res.data ?? [];
				const arr = Array.isArray(list) ? list : [];
				setClasses(arr);
				if (!selectedClassId && arr.length > 0) {
					setSelectedClassId(String(arr[0].id));
				}
			})
			.catch(() => {
				if (active) setError("Failed to load live classes.");
			})
			.finally(() => {
				if (active) setLoadingClasses(false);
			});
		return () => {
			active = false;
		};
	}, []);

	useEffect(() => {
		if (!selectedClassId) {
			setRoster([]);
			setLiveClassInfo(null);
			return;
		}
		let active = true;
		setLoadingRoster(true);
		setError("");
		api
			.get(`/api/teacher/live-classes/${selectedClassId}/attendance`)
			.then((res) => {
				if (!active) return;
				const payload = res.data?.data ?? res.data ?? {};
				setLiveClassInfo(payload.liveClass || null);
				setRoster(Array.isArray(payload.roster) ? payload.roster : []);
			})
			.catch(() => {
				if (active) setError("Failed to load attendance roster.");
			})
			.finally(() => {
				if (active) setLoadingRoster(false);
			});
		return () => {
			active = false;
		};
	}, [selectedClassId]);

	const handleMarkSingle = async (userId, status) => {
		if (!selectedClassId) return;
		setSaving(true);
		try {
			const res = await api.post(
				`/api/teacher/live-classes/${selectedClassId}/attendance`,
				{ records: [{ user_id: userId, status }] },
			);
			const payload = res.data?.data ?? res.data ?? {};
			if (Array.isArray(payload.roster)) setRoster(payload.roster);
		} catch (err) {
			setError(err?.response?.data?.message || "Failed to save attendance.");
		} finally {
			setSaving(false);
		}
	};

	const handleMarkAllPresent = async () => {
		if (!selectedClassId || roster.length === 0) return;
		setSaving(true);
		try {
			const res = await api.post(
				`/api/teacher/live-classes/${selectedClassId}/attendance`,
				{
					records: roster.map((r) => ({ user_id: r.user_id, status: "present" })),
				},
			);
			const payload = res.data?.data ?? res.data ?? {};
			if (Array.isArray(payload.roster)) setRoster(payload.roster);
		} catch (err) {
			setError(err?.response?.data?.message || "Failed to mark all present.");
		} finally {
			setSaving(false);
		}
	};

	return (
		<div className="space-y-6">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
						Batch Attendance Records
					</h1>
					<p className="mt-1 text-sm text-[var(--mu)]">
						Select a scheduled live class session to mark Present, Late, or Absent for enrolled students.
					</p>
				</div>

				{roster.length > 0 && (
					<button
						onClick={handleMarkAllPresent}
						disabled={saving}
						className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 px-4 py-2 text-xs font-semibold text-white"
					>
						<CheckCheck className="h-4 w-4" />
						Mark All Present
					</button>
				)}
			</div>

			{error && (
				<div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300">
					{error}
				</div>
			)}

			{!loadingClasses && classes.length > 0 && (
				<div className="max-w-lg">
					<SelectField
						value={selectedClassId}
						onChange={setSelectedClassId}
						searchable
						searchPlaceholder="Search session..."
						options={classes.map((cls) => ({
							value: String(cls.id),
							label: `${cls.title} — ${cls.course?.title || "Course"}${cls.batch?.name ? ` (${cls.batch.name})` : ""}`,
						}))}
					/>
				</div>
			)}

			{loadingClasses || loadingRoster ? (
				<div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
					<Loader2 className="h-4 w-4 animate-spin text-[var(--ac)]" />
					Loading attendance…
				</div>
			) : classes.length === 0 ? (
				<div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-10 text-center text-sm text-[var(--mu)]">
					No live class sessions scheduled yet. Schedule a live class first to take attendance.
				</div>
			) : roster.length === 0 ? (
				<div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-10 text-center text-sm text-[var(--mu)]">
					No active enrolled students found for {liveClassInfo?.course?.title || "this class"}.
				</div>
			) : (
				<div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
					<table className="w-full min-w-[640px] text-left text-sm">
						<thead>
							<tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
								<th className="px-5 py-3.5">Student</th>
								<th className="px-4 py-3.5">Email</th>
								<th className="px-4 py-3.5">Current Status</th>
								<th className="px-5 py-3.5 text-right">Mark Attendance</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-[var(--bd)]">
							{roster.map((rec) => (
								<tr key={rec.user_id}>
									<td className="px-5 py-3.5 font-semibold text-[var(--tx)]">
										{rec.name}
									</td>
									<td className="px-4 py-3.5 text-xs text-[var(--mu)]">
										{rec.email}
									</td>
									<td className="px-4 py-3.5">
										<span
											className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
												rec.status === "present"
													? "bg-emerald-50 text-emerald-700"
													: rec.status === "late"
														? "bg-amber-50 text-amber-700"
														: rec.status === "absent"
															? "bg-rose-50 text-rose-700"
															: "bg-slate-100 text-slate-600"
											}`}
										>
											{rec.status}
										</span>
									</td>
									<td className="px-5 py-3.5 text-right">
										<div className="inline-flex items-center gap-1.5">
											{["present", "late", "absent"].map((st) => (
												<button
													key={st}
													disabled={saving}
													onClick={() => handleMarkSingle(rec.user_id, st)}
													className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition-colors ${
														rec.status === st
															? st === "present"
																? "bg-emerald-600 text-white"
																: st === "late"
																	? "bg-amber-500 text-white"
																	: "bg-rose-600 text-white"
															: "bg-slate-100 dark:bg-[#182246] text-slate-600 dark:text-slate-300 hover:bg-slate-200"
													}`}
												>
													{st}
												</button>
											))}
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</div>
	);
}
