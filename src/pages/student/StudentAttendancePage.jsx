import { useEffect, useMemo, useState } from "react";
import { Calendar, CheckCircle2, Clock, Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { CATALOG_COURSES } from "../../data/catalog";
import { COURSE_ATTENDANCE_SESSIONS } from "../../data/learningMaterials";
import { fetchMyAttendance, fetchMyEnrollments, markAttendanceRecord } from "../../services/lmsService";
export function StudentAttendancePage() {
	const { user, profile, authReady } = useAuth();
	const [enrollments, setEnrollments] = useState([]);
	const [records, setRecords] = useState([]);
	const [selectedCourseId, setSelectedCourseId] = useState(CATALOG_COURSES[0].id);
	const [loading, setLoading] = useState(true);
	const [savingKey, setSavingKey] = useState(null);
	const [error, setError] = useState(null);
	useEffect(() => {
		if (!authReady || !user) return;
		let active = true;
		setLoading(true);
		Promise.all([fetchMyEnrollments(user.uid), fetchMyAttendance(user.uid)]).then(([enr, att]) => {
			if (!active) return;
			setEnrollments(enr);
			setRecords(att);
			if (enr.length > 0) {
				setSelectedCourseId(enr[0].courseId);
			}
		}).catch(() => {
			if (active) setError("Could not load attendance records right now.");
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, [authReady, user]);
	const recordMap = useMemo(() => {
		const map = new Map();
		for (const rec of records) {
			map.set(`${rec.courseId}_${rec.sessionId}`, rec);
		}
		return map;
	}, [records]);
	const courseSummaries = useMemo(() => {
		return CATALOG_COURSES.map((course) => {
			const sessions = COURSE_ATTENDANCE_SESSIONS.filter((s) => s.courseId === course.id);
			let present = 0;
			let late = 0;
			let absent = 0;
			for (const s of sessions) {
				const rec = recordMap.get(`${course.id}_${s.id}`);
				if (rec?.status === "present") present++;
				else if (rec?.status === "late") late++;
				else if (rec?.status === "absent") absent++;
			}
			const attended = present + late;
			const percent = sessions.length > 0 ? Math.round(attended / sessions.length * 100) : 0;
			const enrolled = enrollments.some((e) => e.courseId === course.id);
			return {
				course,
				total: sessions.length,
				present,
				late,
				absent,
				attended,
				percent,
				enrolled
			};
		});
	}, [recordMap, enrollments]);
	const selectedCourse = CATALOG_COURSES.find((c) => c.id === selectedCourseId) ?? CATALOG_COURSES[0];
	const selectedSessions = COURSE_ATTENDANCE_SESSIONS.filter((s) => s.courseId === selectedCourse.id);
	const selectedSummary = courseSummaries.find((s) => s.course.id === selectedCourse.id) ?? courseSummaries[0];
	const handleMark = async (sessionId, sessionTitle, sessionDate, status) => {
		if (!user || !profile) return;
		const key = `${selectedCourse.id}_${sessionId}`;
		setSavingKey(key);
		setError(null);
		try {
			const saved = await markAttendanceRecord({
				studentId: user.uid,
				studentName: profile.displayName,
				courseId: selectedCourse.id,
				courseTitle: selectedCourse.title,
				sessionId,
				sessionTitle,
				sessionDate,
				status,
				markedBy: "self"
			});
			setRecords((prev) => {
				const filtered = prev.filter((r) => !(r.courseId === selectedCourse.id && r.sessionId === sessionId));
				return [saved, ...filtered];
			});
		} catch {
			setError("Failed to save attendance. Please try again.");
		} finally {
			setSavingKey(null);
		}
	};
	if (loading) {
		return <div className="flex items-center justify-center py-24 text-[var(--mu)]">
			<Loader2 className="h-5 w-5 animate-spin mr-2 text-[var(--pr)]" />
			Loading course-wise attendance…
		</div>;
	}
	return <div className="space-y-8">
		<div>
			<h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
				Course-Wise Attendance
			</h1>
			<p className="mt-1 text-sm text-[var(--mu)]">
				Select any batch to review session attendance and check in for completed or live classes.
			</p>
		</div>

		{error && <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300">
			{error}
		</div>}

		{/* Course-Wise Summary Cards */}
		<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
			{courseSummaries.map((item) => {
				const active = item.course.id === selectedCourse.id;
				return <button key={item.course.id} onClick={() => setSelectedCourseId(item.course.id)} className={`text-left rounded-2xl border p-5 transition-all bg-[var(--cd)] ${active ? "border-[var(--pr)] ring-1 ring-[var(--pr)]/30" : "border-[var(--bd)] hover:border-[var(--ac)]/60"}`}>
					<div className="flex items-center justify-between gap-2 text-xs">
						<span className="font-semibold text-[var(--ac)]">{item.course.track} ICT</span>
						<span className="text-[var(--mu)]">
							{item.enrolled ? "Enrolled" : "Preview"}
						</span>
					</div>
					<h2 className="mt-1.5 text-sm font-bold text-[var(--tx)] line-clamp-1">
						{item.course.title}
					</h2>
					<div className="mt-3 flex items-baseline justify-between tabular-nums">
						<span className="text-2xl font-extrabold text-[var(--tx)]">{item.percent}%</span>
						<span className="text-xs text-[var(--mu)]">
							{item.attended} / {item.total} attended
						</span>
					</div>
					<div className="mt-2 h-1.5 w-full rounded-full bg-[var(--bg)] overflow-hidden">
						<div className="h-full rounded-full bg-[var(--ok)] transition-all" style={{ width: `${item.percent}%` }} />
					</div>
					<p className="mt-2 text-[11px] text-[var(--mu)] tabular-nums">
						Present: {item.present} · Late: {item.late} · Absent: {item.absent}
					</p>
				</button>;
			})}
		</div>

		{/* Selected Course Session Table */}
		<section className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] overflow-hidden">
			<div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[var(--bd)]">
				<div>
					<h2 className="text-base font-bold text-[var(--tx)]">{selectedCourse.title}</h2>
					<p className="text-xs text-[var(--mu)] mt-0.5 tabular-nums">
						Attendance rate: {selectedSummary.percent}% ({selectedSummary.attended} of{" "}
						{selectedSummary.total} sessions)
					</p>
				</div>
				<span className="text-xs font-semibold text-[var(--ok)] tabular-nums">
					Present: {selectedSummary.present} · Late: {selectedSummary.late}
				</span>
			</div>

			<div className="overflow-x-auto">
				<table className="w-full min-w-[680px] text-left text-sm">
					<thead>
						<tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
							<th className="px-6 py-3">Session Topic</th>
							<th className="px-4 py-3">Type</th>
							<th className="px-4 py-3">Date & Time</th>
							<th className="px-4 py-3">Status</th>
							<th className="px-6 py-3 text-right">Mark Attendance</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-[var(--bd)]">
						{selectedSessions.map((session) => {
							const key = `${selectedCourse.id}_${session.id}`;
							const rec = recordMap.get(key);
							const isSaving = savingKey === key;
							return <tr key={session.id}>
								<td className="px-6 py-4 font-semibold text-[var(--tx)]">{session.title}</td>
								<td className="px-4 py-4 text-xs text-[var(--mu)]">{session.type}</td>
								<td className="px-4 py-4 text-xs text-[var(--mu)] tabular-nums whitespace-nowrap">
									<span className="inline-flex items-center gap-1 mr-2">
										<Calendar className="h-3.5 w-3.5" />
										{session.date}
									</span>
									<span className="inline-flex items-center gap-1">
										<Clock className="h-3.5 w-3.5" />
										{session.time}
									</span>
								</td>
								<td className="px-4 py-4">
									{rec ? <span className={`inline-flex items-center gap-1 text-xs font-semibold capitalize ${rec.status === "present" ? "text-[var(--ok)]" : rec.status === "late" ? "text-amber-600 dark:text-amber-400" : "text-[var(--pr)]"}`}>
										<CheckCircle2 className="h-3.5 w-3.5" />
										{rec.status}
									</span> : <span className="text-xs text-[var(--mu)]">Not marked</span>}
								</td>
								<td className="px-6 py-4 text-right whitespace-nowrap">
									<div className="inline-flex items-center gap-2">
										{isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--ac)]" />}
										<button type="button" disabled={isSaving} onClick={() => handleMark(session.id, session.title, session.date, "present")} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${rec?.status === "present" ? "bg-[var(--ok)] text-white" : "border border-[var(--bd)] bg-[var(--bg)] text-[var(--tx)] hover:border-[var(--ok)]"}`}>
											Present
										</button>
										<button type="button" disabled={isSaving} onClick={() => handleMark(session.id, session.title, session.date, "late")} className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${rec?.status === "late" ? "bg-amber-500 text-white" : "border border-[var(--bd)] bg-[var(--bg)] text-[var(--tx)] hover:border-amber-500"}`}>
											Late
										</button>
									</div>
								</td>
							</tr>;
						})}
					</tbody>
				</table>
			</div>
		</section>
	</div>;
}
