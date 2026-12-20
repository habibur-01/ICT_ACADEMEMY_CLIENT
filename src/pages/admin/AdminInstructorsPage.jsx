import { useEffect, useMemo, useState } from "react";
import { GraduationCap, Loader2, Search, UserPlus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { assignUserRole, fetchAllUsers, updateUserTrack } from "../../services/lmsService";
import { logAdminActivity } from "../../services/adminExtendedService";
export function AdminInstructorsPage() {
	const { user: currentUser, profile } = useAuth();
	const [users, setUsers] = useState([]);
	const [loading, setLoading] = useState(true);
	const [busyUid, setBusyUid] = useState(null);
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedStudentUid, setSelectedStudentUid] = useState("");
	const [feedback, setFeedback] = useState(null);
	useEffect(() => {
		let active = true;
		fetchAllUsers().then((list) => {
			if (active) setUsers(list);
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const instructors = useMemo(() => {
		const q = searchQuery.trim().toLowerCase();
		return users.filter((u) => u.role === "teacher" || u.role === "admin").filter((u) => {
			if (!q) return true;
			return u.displayName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.track.toLowerCase().includes(q);
		});
	}, [users, searchQuery]);
	const studentCandidates = useMemo(() => users.filter((u) => u.role === "student"), [users]);
	const handlePromote = async () => {
		const target = users.find((u) => u.uid === selectedStudentUid);
		if (!target) return;
		setBusyUid(target.uid);
		setFeedback(null);
		try {
			await assignUserRole(target, "teacher");
			setUsers((prev) => prev.map((u) => u.uid === target.uid ? {
				...u,
				role: "teacher"
			} : u));
			setSelectedStudentUid("");
			setFeedback({
				type: "ok",
				text: `Promoted ${target.displayName} to Teacher.`
			});
			if (currentUser && profile) {
				void logAdminActivity({
					actorId: currentUser.uid,
					actorName: profile.displayName,
					action: "Promoted user to Teacher",
					entityType: "instructor",
					entityLabel: target.email
				});
			}
		} catch {
			setFeedback({
				type: "err",
				text: "Failed to promote user."
			});
		} finally {
			setBusyUid(null);
		}
	};
	const handleRevertToStudent = async (target) => {
		if (target.role !== "teacher") return;
		setBusyUid(target.uid);
		setFeedback(null);
		try {
			await assignUserRole(target, "student");
			setUsers((prev) => prev.map((u) => u.uid === target.uid ? {
				...u,
				role: "student"
			} : u));
			setFeedback({
				type: "ok",
				text: `Reverted ${target.displayName} back to Student.`
			});
		} catch {
			setFeedback({
				type: "err",
				text: "Failed to update instructor role."
			});
		} finally {
			setBusyUid(null);
		}
	};
	const handleTrackChange = async (target, track) => {
		setBusyUid(target.uid);
		try {
			await updateUserTrack(target, track);
			setUsers((prev) => prev.map((u) => u.uid === target.uid ? {
				...u,
				track
			} : u));
			setFeedback({
				type: "ok",
				text: `Updated ${target.displayName}'s assigned track to ${track}.`
			});
		} finally {
			setBusyUid(null);
		}
	};
	return <div className="space-y-6">
		<div>
			<h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
				Instructor Management
			</h1>
			<p className="mt-1 text-sm text-[var(--mu)]">
				Promote students to instructors, assign teaching tracks, and manage active faculty.
			</p>
		</div>

		{/* Promote User Bar */}
		<div className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-4 flex flex-wrap items-center gap-3">
			<div className="flex items-center gap-2 text-xs font-semibold text-[var(--tx)]">
				<UserPlus className="h-4 w-4 text-[var(--ac)]" />
				Promote Account to Instructor:
			</div>
			<select value={selectedStudentUid} onChange={(e) => setSelectedStudentUid(e.target.value)} className="flex-1 min-w-[220px] rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--tx)]">
				<option value="">Select a student account…</option>
				{studentCandidates.map((st) => <option key={st.uid} value={st.uid}>
					{st.displayName} ({st.email}) — {st.track}
				</option>)}
			</select>
			<button type="button" disabled={!selectedStudentUid || !!busyUid} onClick={handlePromote} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ac)] hover:opacity-90 disabled:opacity-50 px-4 py-2 text-xs font-semibold text-white">
				Promote to Teacher
			</button>
		</div>

		{feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
			{feedback.text}
		</div>}

		{/* Search */}
		<div className="relative max-w-sm">
			<Search className="h-4 w-4 text-[var(--mu)] absolute left-3 top-1/2 -translate-y-1/2" />
			<input type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search instructors…" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--cd)] pl-9 pr-3 py-2 text-sm text-[var(--tx)] placeholder:text-[var(--mu)]" />
		</div>

		{loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
			<Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
			Loading instructors…
		</div> : instructors.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
			<GraduationCap className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
			<p className="text-sm font-semibold text-[var(--tx)]">No instructors found</p>
		</div> : <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
			<table className="w-full min-w-[680px] text-left text-sm">
				<thead>
					<tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
						<th className="px-5 py-3.5">Instructor</th>
						<th className="px-4 py-3.5">Email</th>
						<th className="px-4 py-3.5">Role</th>
						<th className="px-4 py-3.5">Teaching Track</th>
						<th className="px-5 py-3.5 text-right">Actions</th>
					</tr>
				</thead>
				<tbody className="divide-y divide-[var(--bd)]">
					{instructors.map((inst) => <tr key={inst.uid} className="hover:bg-[var(--bg)]/50">
						<td className="px-5 py-3.5 font-semibold text-[var(--tx)]">
							{inst.displayName}
						</td>
						<td className="px-4 py-3.5 text-xs text-[var(--mu)]">{inst.email}</td>
						<td className="px-4 py-3.5">
							<span className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${inst.role === "admin" ? "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]" : "border-[var(--ac)]/30 bg-[var(--ac)]/10 text-[var(--ac)]"}`}>
								{inst.role}
							</span>
						</td>
						<td className="px-4 py-3.5">
							<select value={inst.track} disabled={busyUid === inst.uid} onChange={(e) => handleTrackChange(inst, e.target.value)} className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1 text-xs font-semibold text-[var(--tx)]">
								<option value="SSC">SSC</option>
								<option value="HSC">HSC</option>
								<option value="Admission">Admission</option>
							</select>
						</td>
						<td className="px-5 py-3.5 text-right">
							{inst.role === "teacher" ? <button type="button" disabled={busyUid === inst.uid} onClick={() => handleRevertToStudent(inst)} className="rounded-lg border border-[var(--bd)] px-3 py-1 text-xs font-semibold text-[var(--pr)] hover:bg-[var(--pr)]/10">
								Remove Teacher
							</button> : <span className="text-xs text-[var(--mu)]">Admin Access</span>}
						</td>
					</tr>)}
				</tbody>
			</table>
		</div>}
	</div>;
}
