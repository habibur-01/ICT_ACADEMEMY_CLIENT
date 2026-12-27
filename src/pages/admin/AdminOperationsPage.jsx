import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Mail, MessageSquare, Plus, Send, Trash2, Video, X } from "lucide-react";
import { CATALOG_COURSES } from "../../data/catalog";
import { api } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import { answerDoubtTicket, createLiveClass, deleteDoubtTicket, deleteLiveClass, fetchAllDoubts, fetchLiveClasses, updateLiveClassStatus } from "../../services/lmsService";
import { SelectField } from "../../components/ui";
import { confirmAction } from "../../utils/alert";
export function AdminOperationsPage() {
	const { user, profile } = useAuth();
	const [activeTab, setActiveTab] = useState("doubts");
	const [loading, setLoading] = useState(true);
	const [busyId, setBusyId] = useState(null);
	const [feedback, setFeedback] = useState(null);
	// Doubts state
	const [doubts, setDoubts] = useState([]);
	const [doubtFilter, setDoubtFilter] = useState("all");
	const [replyDrafts, setReplyDrafts] = useState({});
	// Contact messages state
	const [contactMessages, setContactMessages] = useState([]);
	// Live classes state
	const [liveClasses, setLiveClasses] = useState([]);
	const [scheduleOpen, setScheduleOpen] = useState(false);
	const [newClass, setNewClass] = useState({
		courseId: CATALOG_COURSES[0].id,
		title: "",
		scheduledDate: new Date().toISOString().slice(0, 10),
		startTime: "08:00 PM",
		durationMinutes: "60",
		meetingUrl: "https://meet.google.com/",
		status: "upcoming"
	});
	useEffect(() => {
		let active = true;
		Promise.all([
			fetchAllDoubts().catch(() => []),
			fetchLiveClasses().catch(() => []),
			api.get("/api/admin/messages").then((r) => r.data?.data ?? r.data ?? []).catch(() => [])
		]).then(([doubtList, liveList, msgList]) => {
			if (!active) return;
			setDoubts(doubtList);
			setLiveClasses(liveList);
			setContactMessages(Array.isArray(msgList) ? msgList : []);
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const filteredDoubts = doubts.filter((d) => doubtFilter === "all" || d.status === doubtFilter);
	const handleReplyDoubt = async (doubt) => {
		if (!user || !profile) return;
		const text = (replyDrafts[doubt.id] ?? "").trim();
		if (text.length < 2) return;
		setBusyId(doubt.id);
		setFeedback(null);
		try {
			const updated = await answerDoubtTicket(doubt.id, text);
			setDoubts((prev) => prev.map((d) => d.id === doubt.id ? updated : d));
			setReplyDrafts((prev) => ({
				...prev,
				[doubt.id]: ""
			}));
			setFeedback({
				type: "ok",
				text: "Reply posted and doubt marked answered."
			});
		} catch (err) {
			setFeedback({
				type: "err",
				text: err?.response?.data?.message || "Could not post reply."
			});
		} finally {
			setBusyId(null);
		}
	};
	const handleDeleteDoubt = async (doubtId) => {
		const res = await confirmAction({
			title: "Delete support ticket?",
			text: "This will permanently delete the student support ticket.",
			confirmButtonText: "Delete"
		});
		if (!res.isConfirmed) return;
		setBusyId(doubtId);
		setFeedback(null);
		try {
			await deleteDoubtTicket(doubtId, true);
			setDoubts((prev) => prev.filter((d) => d.id !== doubtId));
			setFeedback({
				type: "ok",
				text: "Support ticket removed."
			});
		} catch (err) {
			setFeedback({
				type: "err",
				text: err?.response?.data?.message || "Could not delete support ticket."
			});
		} finally {
			setBusyId(null);
		}
	};
	const handleDeleteContactMessage = async (msgId) => {
		const res = await confirmAction({
			title: "Delete message?",
			text: "This contact message will be permanently removed.",
			confirmButtonText: "Delete"
		});
		if (!res.isConfirmed) return;
		setBusyId(`msg-${msgId}`);
		try {
			await api.delete(`/api/admin/messages/${msgId}`);
			setContactMessages((prev) => prev.filter((m) => m.id !== msgId));
			setFeedback({ type: "ok", text: "Contact message deleted." });
		} catch (err) {
			setFeedback({
				type: "err",
				text: err?.response?.data?.message || "Could not delete message."
			});
		} finally {
			setBusyId(null);
		}
	};
	const handleScheduleLive = async (e) => {
		e.preventDefault();
		if (!user || !profile) return;
		const course = CATALOG_COURSES.find((c) => c.id === newClass.courseId) ?? CATALOG_COURSES[0];
		setBusyId("schedule");
		setFeedback(null);
		try {
			const id = await createLiveClass({
				courseId: course.id,
				courseTitle: course.title,
				track: course.track,
				title: newClass.title,
				instructorId: user.uid,
				instructorName: profile.displayName,
				scheduledDate: newClass.scheduledDate,
				startTime: newClass.startTime,
				durationMinutes: Math.max(15, Number(newClass.durationMinutes) || 60),
				meetingUrl: newClass.meetingUrl,
				status: newClass.status
			});
			setLiveClasses((prev) => [{
				id,
				courseId: course.id,
				courseTitle: course.title,
				track: course.track,
				title: newClass.title,
				instructorName: profile.displayName,
				scheduledDate: newClass.scheduledDate,
				startTime: newClass.startTime,
				durationMinutes: Math.max(15, Number(newClass.durationMinutes) || 60),
				meetingUrl: newClass.meetingUrl,
				status: newClass.status,
				isCustom: true
			}, ...prev]);
			setScheduleOpen(false);
			setNewClass((prev) => ({
				...prev,
				title: ""
			}));
			setFeedback({
				type: "ok",
				text: "Live class scheduled."
			});
		} catch {
			setFeedback({
				type: "err",
				text: "Could not schedule live class."
			});
		} finally {
			setBusyId(null);
		}
	};
	const handleLiveStatus = async (cls, status) => {
		setBusyId(cls.id);
		setFeedback(null);
		try {
			await updateLiveClassStatus(cls.id, status);
			setLiveClasses((prev) => prev.map((c) => c.id === cls.id ? {
				...c,
				status
			} : c));
			setFeedback({
				type: "ok",
				text: `Live class marked as ${status}.`
			});
		} catch {
			setFeedback({
				type: "err",
				text: "Could not update live class status."
			});
		} finally {
			setBusyId(null);
		}
	};
	const handleDeleteLive = async (classId) => {
		setBusyId(classId);
		setFeedback(null);
		try {
			await deleteLiveClass(classId);
			setLiveClasses((prev) => prev.filter((c) => c.id !== classId));
			setFeedback({
				type: "ok",
				text: "Live class deleted."
			});
		} catch {
			setFeedback({
				type: "err",
				text: "Could not delete live class."
			});
		} finally {
			setBusyId(null);
		}
	};
	return <div className="space-y-6">
		<div className="flex flex-wrap items-end justify-between gap-4">
			<div>
				<h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
					Operations & Moderation
				</h1>
				<p className="mt-1 text-sm text-[var(--mu)]">
					Moderate student doubt threads and control scheduled live classes across all tracks.
				</p>
			</div>

			<div className="flex items-center gap-2">
				<button type="button" onClick={() => setActiveTab("doubts")} className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${activeTab === "doubts" ? "bg-[var(--pr)] text-white" : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"}`}>
					<MessageSquare className="h-3.5 w-3.5" />
					Doubts ({doubts.filter((d) => d.status === "open").length} open)
				</button>
				<button type="button" onClick={() => setActiveTab("messages")} className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${activeTab === "messages" ? "bg-[var(--ok)] text-white" : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"}`}>
					<Mail className="h-3.5 w-3.5" />
					Messages ({contactMessages.length})
				</button>
				<button type="button" onClick={() => setActiveTab("live")} className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${activeTab === "live" ? "bg-[var(--ac)] text-white" : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"}`}>
					<Video className="h-3.5 w-3.5" />
					Live Classes ({liveClasses.length})
				</button>
			</div>
		</div>

		{feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
			{feedback.text}
		</div>}

		{loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
			<Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
			Loading operations data…
		</div> : activeTab === "messages" ? <div className="space-y-3">
			{contactMessages.length === 0 ? <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-10 text-center text-sm text-[var(--mu)]">
				No contact messages found.
			</div> : contactMessages.map((msg) => <article key={msg.id} className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-2">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div>
						<p className="text-sm font-bold text-[var(--tx)]">{msg.name || "Visitor"}</p>
						<p className="text-xs text-[var(--mu)]">{msg.phone || "No phone"} · {msg.at ? new Date(msg.at).toLocaleString() : ""}</p>
					</div>
					<button type="button" disabled={busyId === `msg-${msg.id}`} onClick={() => handleDeleteContactMessage(msg.id)} aria-label="Delete message" className="rounded-lg p-1.5 text-[var(--mu)] hover:bg-[var(--pr)]/10 hover:text-[var(--pr)]">
						<Trash2 className="h-3.5 w-3.5" />
					</button>
				</div>
				<p className="rounded-lg bg-[var(--bg)]/60 p-3 text-xs leading-relaxed text-[var(--tx)]">{msg.msg}</p>
			</article>)}
		</div> : activeTab === "doubts" ? <div className="space-y-4">
			<div className="flex flex-wrap items-center gap-2">
				{[
					"all",
					"open",
					"answered",
					"resolved"
				].map((status) => <button key={status} type="button" onClick={() => setDoubtFilter(status)} className={`rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${doubtFilter === status ? "border-[var(--ac)] bg-[var(--ac)]/10 text-[var(--ac)]" : "border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"}`}>
					{status}
				</button>)}
			</div>

			{filteredDoubts.length === 0 ? <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-10 text-center text-sm text-[var(--mu)]">
				No doubts found for this filter.
			</div> : <div className="space-y-3">
				{filteredDoubts.map((doubt) => <article key={doubt.id} className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-3">
					<div className="flex flex-wrap items-start justify-between gap-2">
						<div>
							<p className="text-xs text-[var(--mu)]">
								<span className="font-semibold text-[var(--tx)]">{doubt.studentName}</span> ·{" "}
								{doubt.courseTitle} ({doubt.chapter})
							</p>
							<p className="mt-1 text-sm font-semibold text-[var(--tx)]">
								{doubt.question}
							</p>
						</div>
						<div className="flex items-center gap-2">
							<span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${doubt.status === "open" ? "border-[var(--pr)]/30 bg-[var(--pr)]/10 text-[var(--pr)]" : "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]"}`}>
								{doubt.status}
							</span>
							<button type="button" disabled={busyId === doubt.id} onClick={() => handleDeleteDoubt(doubt.id)} aria-label="Delete doubt" className="rounded-lg p-1.5 text-[var(--mu)] hover:bg-[var(--pr)]/10 hover:text-[var(--pr)]">
								<Trash2 className="h-3.5 w-3.5" />
							</button>
						</div>
					</div>

					{doubt.answer && <div className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] p-3 text-xs text-[var(--tx)]">
						<p className="font-semibold text-[var(--ok)] inline-flex items-center gap-1 mb-1">
							<CheckCircle2 className="h-3.5 w-3.5" />
							Reply by {doubt.answeredByName ?? "Admin/Teacher"}
						</p>
						<p className="leading-relaxed">{doubt.answer}</p>
					</div>}

					{doubt.status !== "resolved" && <div className="flex items-center gap-2">
						<input type="text" value={replyDrafts[doubt.id] ?? ""} onChange={(e) => setReplyDrafts((prev) => ({
							...prev,
							[doubt.id]: e.target.value
						}))} placeholder="Write or update an answer…" className="flex-1 rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--tx)] placeholder:text-[var(--mu)]" />
						<button type="button" disabled={busyId === doubt.id} onClick={() => handleReplyDoubt(doubt)} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ac)] hover:opacity-90 px-3.5 py-2 text-xs font-semibold text-white">
							<Send className="h-3.5 w-3.5" />
							Reply
						</button>
					</div>}
				</article>)}
			</div>}
		</div> : <div className="space-y-4">
			<div className="flex justify-end">
				<button type="button" onClick={() => setScheduleOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ac)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
					<Plus className="h-4 w-4" />
					Schedule Live Class
				</button>
			</div>

			{liveClasses.length === 0 ? <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-10 text-center text-sm text-[var(--mu)]">
				No live classes scheduled in Firestore yet.
			</div> : <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
				<table className="w-full min-w-[740px] text-left text-sm">
					<thead>
						<tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
							<th className="px-5 py-3.5">Session</th>
							<th className="px-4 py-3.5">Course / Track</th>
							<th className="px-4 py-3.5">Schedule</th>
							<th className="px-4 py-3.5">Status</th>
							<th className="px-5 py-3.5 text-right">Actions</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-[var(--bd)]">
						{liveClasses.map((cls) => <tr key={cls.id} className="hover:bg-[var(--bg)]/50">
							<td className="px-5 py-3.5">
								<p className="font-semibold text-[var(--tx)]">{cls.title}</p>
								<p className="text-[11px] text-[var(--mu)]">{cls.instructorName}</p>
							</td>
							<td className="px-4 py-3.5 text-xs text-[var(--mu)]">
								{cls.courseTitle} ({cls.track})
							</td>
							<td className="px-4 py-3.5 text-xs text-[var(--tx)] tabular-nums">
								{cls.scheduledDate} · {cls.startTime} ({cls.durationMinutes} min)
							</td>
							<td className="px-4 py-3.5">
								<SelectField
									value={cls.status}
									disabled={busyId === cls.id}
									aria-label={`Status for ${cls.title}`}
									onChange={(val) => handleLiveStatus(cls, val)}
									className="min-w-[120px]"
									buttonClassName="py-1 text-xs font-semibold capitalize"
									options={[
										{ value: "upcoming", label: "Upcoming" },
										{ value: "live", label: "Live" },
										{ value: "ended", label: "Ended" },
									]}
								/>
							</td>
							<td className="px-5 py-3.5 text-right">
								<button type="button" disabled={busyId === cls.id} onClick={() => handleDeleteLive(cls.id)} aria-label="Delete live class" className="rounded-lg p-1.5 text-[var(--mu)] hover:bg-[var(--pr)]/10 hover:text-[var(--pr)]">
									<Trash2 className="h-3.5 w-3.5" />
								</button>
							</td>
						</tr>)}
					</tbody>
				</table>
			</div>}
		</div>}

		{/* Schedule Live Class Modal */}
		{scheduleOpen && <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			<div className="fixed inset-0 bg-slate-950/60" onClick={() => setScheduleOpen(false)} aria-hidden="true" />
			<form onSubmit={handleScheduleLive} className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl overflow-hidden">
				<div className="flex items-center justify-between px-5 py-4 border-b border-[var(--bd)]">
					<h3 className="text-base font-bold text-[var(--tx)]">Schedule Live Class</h3>
					<button type="button" onClick={() => setScheduleOpen(false)} className="p-1 text-[var(--mu)] hover:text-[var(--tx)]">
						<X className="h-4 w-4" />
					</button>
				</div>
				<div className="p-5 space-y-3.5">
					<SelectField
						label="Course"
						labelClassName="text-xs font-semibold text-[var(--tx)]"
						searchable
						searchPlaceholder="Search course..."
						value={newClass.courseId}
						onChange={(val) => setNewClass({ ...newClass, courseId: val })}
						options={CATALOG_COURSES.map((c) => ({
							value: c.id,
							label: `${c.title} (${c.track})`,
						}))}
					/>
					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Topic Title
						</label>
						<input required value={newClass.title} onChange={(e) => setNewClass({
							...newClass,
							title: e.target.value
						})} placeholder="e.g., Chapter 3: De Morgan Laws Marathon" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
					</div>
					<div className="grid grid-cols-2 gap-3">
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">Date</label>
							<input type="date" required value={newClass.scheduledDate} onChange={(e) => setNewClass({
								...newClass,
								scheduledDate: e.target.value
							})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
						</div>
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">Time</label>
							<input required value={newClass.startTime} onChange={(e) => setNewClass({
								...newClass,
								startTime: e.target.value
							})} placeholder="08:00 PM" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
						</div>
					</div>
					<div className="grid grid-cols-2 gap-3">
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
								Duration (min)
							</label>
							<input type="number" min={15} max={480} value={newClass.durationMinutes} onChange={(e) => setNewClass({
								...newClass,
								durationMinutes: e.target.value
							})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] tabular-nums" />
						</div>
						<SelectField
							label="Status"
							labelClassName="text-xs font-semibold text-[var(--tx)]"
							value={newClass.status}
							onChange={(val) => setNewClass({ ...newClass, status: val })}
							options={[
								{ value: "upcoming", label: "Upcoming" },
								{ value: "live", label: "Live" },
								{ value: "ended", label: "Ended" },
							]}
						/>
					</div>
					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Meeting URL
						</label>
						<input type="url" required value={newClass.meetingUrl} onChange={(e) => setNewClass({
							...newClass,
							meetingUrl: e.target.value
						})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
					</div>
				</div>
				<div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[var(--bd)] bg-[var(--bg)]">
					<button type="button" onClick={() => setScheduleOpen(false)} className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]">
						Cancel
					</button>
					<button type="submit" disabled={busyId === "schedule"} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ac)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
						{busyId === "schedule" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
						Schedule
					</button>
				</div>
			</form>
		</div>}
	</div>;
}
