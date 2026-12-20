import { useEffect, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { CATALOG_COURSES } from "../../data/catalog";
import { useAuth } from "../../context/AuthContext";
import { createLiveClass, fetchLiveClasses, updateLiveClassStatus } from "../../services/lmsService";
export function TeacherLiveClassesPage() {
	const { user, profile } = useAuth();
	const [classes, setClasses] = useState([]);
	const [loading, setLoading] = useState(true);
	const [courseId, setCourseId] = useState(CATALOG_COURSES[0].id);
	const [title, setTitle] = useState("");
	const [scheduledDate, setScheduledDate] = useState("Friday");
	const [startTime, setStartTime] = useState("08:00 PM");
	const [durationMinutes, setDurationMinutes] = useState(60);
	const [meetingUrl, setMeetingUrl] = useState("https://meet.google.com");
	const [creating, setCreating] = useState(false);
	useEffect(() => {
		let active = true;
		fetchLiveClasses().then((list) => {
			if (active) setClasses(list);
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const handleCreate = async (e) => {
		e.preventDefault();
		if (!user || !profile || !title.trim()) return;
		const course = CATALOG_COURSES.find((c) => c.id === courseId) ?? CATALOG_COURSES[0];
		setCreating(true);
		try {
			const id = await createLiveClass({
				courseId: course.id,
				courseTitle: course.title,
				track: course.track,
				title: title.trim(),
				instructorId: user.uid,
				instructorName: profile.displayName,
				scheduledDate,
				startTime,
				durationMinutes,
				meetingUrl,
				status: "upcoming"
			});
			setClasses((prev) => [{
				id,
				courseId: course.id,
				courseTitle: course.title,
				track: course.track,
				title: title.trim(),
				instructorName: profile.displayName,
				scheduledDate,
				startTime,
				durationMinutes,
				meetingUrl,
				status: "upcoming",
				isCustom: true
			}, ...prev]);
			setTitle("");
		} finally {
			setCreating(false);
		}
	};
	const handleStatus = async (id, status) => {
		await updateLiveClassStatus(id, status);
		setClasses((prev) => prev.map((c) => c.id === id ? {
			...c,
			status
		} : c));
	};
	return <div className="space-y-8">
		<div>
			<h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
				Manage Live Classes
			</h1>
			<p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
				Schedule classes that immediately appear inside the Student Live Classes tab.
			</p>
		</div>

		<form onSubmit={handleCreate} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-6 space-y-4">
			<h2 className="text-base font-bold text-slate-900 dark:text-white">
				Schedule New Session
			</h2>
			<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
				<select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#182246] px-3 py-2 text-sm text-slate-900 dark:text-white">
					{CATALOG_COURSES.map((c) => <option key={c.id} value={c.id}>
						{c.title}
					</option>)}
				</select>
				<input type="text" value={title} maxLength={140} required onChange={(e) => setTitle(e.target.value)} placeholder="Session topic (e.g. HTML Forms & Tables)" className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#182246] px-3 py-2 text-sm text-slate-900 dark:text-white" />
				<input type="text" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} placeholder="Date / Day" className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#182246] px-3 py-2 text-sm text-slate-900 dark:text-white" />
				<input type="text" value={startTime} onChange={(e) => setStartTime(e.target.value)} placeholder="Start Time" className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#182246] px-3 py-2 text-sm text-slate-900 dark:text-white" />
				<input type="number" min={15} max={240} value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} placeholder="Duration (minutes)" className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#182246] px-3 py-2 text-sm text-slate-900 dark:text-white" />
				<input type="url" value={meetingUrl} onChange={(e) => setMeetingUrl(e.target.value)} placeholder="https://meet.google.com/..." className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#182246] px-3 py-2 text-sm text-slate-900 dark:text-white" />
			</div>

			<button type="submit" disabled={creating} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 px-5 py-2.5 text-sm font-semibold text-white">
				{creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
				Publish Live Class
			</button>
		</form>

		{loading ? <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
			<Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
			Loading classes…
		</div> : <div className="space-y-3">
			{classes.map((cls) => <div key={cls.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-4">
				<div>
					<p className="text-sm font-bold text-slate-900 dark:text-white">{cls.title}</p>
					<p className="text-xs text-slate-500 dark:text-slate-400">
						{cls.track} · {cls.scheduledDate} at {cls.startTime} · {cls.durationMinutes} min
					</p>
				</div>
				<div className="flex items-center gap-2">
					{[
						"upcoming",
						"live",
						"ended"
					].map((st) => <button key={st} onClick={() => handleStatus(cls.id, st)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${cls.status === st ? "bg-indigo-600 text-white" : "bg-slate-100 dark:bg-[#182246] text-slate-600 dark:text-slate-300"}`}>
						{st}
					</button>)}
				</div>
			</div>)}
		</div>}
	</div>;
}
