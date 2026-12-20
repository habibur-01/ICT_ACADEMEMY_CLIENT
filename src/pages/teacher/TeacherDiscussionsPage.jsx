import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Loader2, MessagesSquare, Send } from "lucide-react";
import { CATALOG_COURSES } from "../../data/catalog";
import { useAuth } from "../../context/AuthContext";
import { answerDoubtTicket, fetchAllDoubts } from "../../services/lmsService";
export function TeacherDiscussionsPage() {
	const { user, profile } = useAuth();
	const [threads, setThreads] = useState([]);
	const [loading, setLoading] = useState(true);
	const [courseFilter, setCourseFilter] = useState("all");
	const [statusFilter, setStatusFilter] = useState("all");
	const [drafts, setDrafts] = useState({});
	const [busyId, setBusyId] = useState(null);
	const [feedback, setFeedback] = useState(null);
	useEffect(() => {
		let active = true;
		fetchAllDoubts().then((list) => {
			if (active) setThreads(list);
		}).catch(() => []).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const filtered = useMemo(() => threads.filter((t) => {
		if (courseFilter !== "all" && t.courseId !== courseFilter) return false;
		if (statusFilter !== "all" && t.status !== statusFilter) return false;
		return true;
	}), [
		threads,
		courseFilter,
		statusFilter
	]);
	const handleReply = async (thread) => {
		if (!user || !profile) return;
		const text = (drafts[thread.id] ?? "").trim();
		if (text.length < 2) return;
		setBusyId(thread.id);
		setFeedback(null);
		try {
			await answerDoubtTicket(thread.id, text, user.uid, profile.displayName);
			setThreads((prev) => prev.map((item) => item.id === thread.id ? {
				...item,
				answer: text,
				answeredById: user.uid,
				answeredByName: profile.displayName,
				status: "answered"
			} : item));
			setDrafts((prev) => ({
				...prev,
				[thread.id]: ""
			}));
			setFeedback({
				type: "ok",
				text: "Reply posted to discussion thread."
			});
		} catch {
			setFeedback({
				type: "err",
				text: "Could not post reply."
			});
		} finally {
			setBusyId(null);
		}
	};
	return <div className="space-y-6">
		<div>
			<h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
				Discussions
			</h1>
			<p className="mt-1 text-sm text-[var(--mu)]">
				Browse course-wise chapter discussions and respond directly to student questions.
			</p>
		</div>

		{feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
			{feedback.text}
		</div>}

		<div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-3.5">
			<select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} aria-label="Filter discussions by course" className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--tx)]">
				<option value="all">All Courses</option>
				{CATALOG_COURSES.map((c) => <option key={c.id} value={c.id}>
					{c.title}
				</option>)}
			</select>

			<div className="flex flex-wrap items-center gap-1.5">
				{[
					"all",
					"open",
					"answered",
					"resolved"
				].map((status) => <button key={status} type="button" onClick={() => setStatusFilter(status)} className={`rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${statusFilter === status ? "border-[var(--ac)] bg-[var(--ac)]/10 text-[var(--ac)]" : "border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)] hover:text-[var(--tx)]"}`}>
					{status}
				</button>)}
			</div>
		</div>

		{loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
			<Loader2 className="h-4 w-4 animate-spin text-[var(--ac)]" />
			Loading discussions…
		</div> : filtered.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
			<MessagesSquare className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
			<p className="text-sm font-semibold text-[var(--tx)]">No discussion threads found</p>
		</div> : <div className="space-y-3">
			{filtered.map((thread) => <article key={thread.id} className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-3">
				<div className="flex flex-wrap items-start justify-between gap-2">
					<div>
						<p className="text-xs text-[var(--mu)]">
							<span className="font-semibold text-[var(--tx)]">{thread.studentName}</span> ·{" "}
							{thread.courseTitle} ({thread.chapter})
						</p>
						<p className="mt-1 text-sm font-bold text-[var(--tx)]">{thread.question}</p>
					</div>
					<span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${thread.status === "open" ? "border-[var(--pr)]/30 bg-[var(--pr)]/10 text-[var(--pr)]" : "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]"}`}>
						{thread.status}
					</span>
				</div>

				{thread.answer && <div className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] p-3 text-xs text-[var(--tx)]">
					<p className="font-semibold text-[var(--ok)] inline-flex items-center gap-1 mb-1">
						<CheckCircle2 className="h-3.5 w-3.5" />
						{thread.answeredByName ?? "Instructor"}
					</p>
					<p className="leading-relaxed">{thread.answer}</p>
				</div>}

				{thread.status !== "resolved" && <div className="flex items-center gap-2">
					<input type="text" value={drafts[thread.id] ?? ""} onChange={(e) => setDrafts((prev) => ({
						...prev,
						[thread.id]: e.target.value
					}))} placeholder="Post a reply to this thread…" className="flex-1 rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--tx)] placeholder:text-[var(--mu)]" />
					<button type="button" disabled={busyId === thread.id} onClick={() => handleReply(thread)} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ac)] hover:opacity-90 px-3.5 py-2 text-xs font-semibold text-white">
						<Send className="h-3.5 w-3.5" />
						Reply
					</button>
				</div>}
			</article>)}
		</div>}
	</div>;
}
