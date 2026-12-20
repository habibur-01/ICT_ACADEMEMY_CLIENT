import { useEffect, useState } from "react";
import { Check, Loader2, Minus, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { assignUserRole, fetchAllUsers } from "../../services/lmsService";
import { logAdminActivity } from "../../services/adminExtendedService";
const PERMISSION_MATRIX = [
	{
		module: "Courses",
		capability: "Browse & enroll in courses",
		student: true,
		teacher: true,
		admin: true
	},
	{
		module: "Courses",
		capability: "Create/edit courses, categories, modules & lessons",
		student: false,
		teacher: false,
		admin: true
	},
	{
		module: "Students",
		capability: "View own profile, progress & attendance",
		student: true,
		teacher: false,
		admin: true
	},
	{
		module: "Students",
		capability: "Approve payments & manage all enrollments",
		student: false,
		teacher: false,
		admin: true
	},
	{
		module: "Exams",
		capability: "Take MCQ exams & view own attempts",
		student: true,
		teacher: true,
		admin: true
	},
	{
		module: "Exams",
		capability: "Add custom MCQ questions & review results",
		student: false,
		teacher: true,
		admin: true
	},
	{
		module: "Exams",
		capability: "Create/delete managed exams",
		student: false,
		teacher: false,
		admin: true
	},
	{
		module: "Certificates",
		capability: "View & print own issued certificates",
		student: true,
		teacher: true,
		admin: true
	},
	{
		module: "Certificates",
		capability: "Issue, revoke & run automated certificate batches",
		student: false,
		teacher: false,
		admin: true
	},
	{
		module: "Finance",
		capability: "Configure gateways, coupons & revenue analytics",
		student: false,
		teacher: false,
		admin: true
	},
	{
		module: "System",
		capability: "Manage CMS, user roles & audit activity logs",
		student: false,
		teacher: false,
		admin: true
	}
];
export function AdminRolesPage() {
	const { user, profile } = useAuth();
	const [users, setUsers] = useState([]);
	const [loading, setLoading] = useState(true);
	const [busyUid, setBusyUid] = useState(null);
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
	const handleRoleChange = async (target, nextRole) => {
		if (target.role === nextRole) return;
		if (user && target.uid === user.uid && nextRole !== "admin") {
			setFeedback({
				type: "err",
				text: "You cannot demote your own active admin account."
			});
			return;
		}
		setBusyUid(target.uid);
		setFeedback(null);
		try {
			await assignUserRole(target, nextRole);
			setUsers((prev) => prev.map((u) => u.uid === target.uid ? {
				...u,
				role: nextRole
			} : u));
			setFeedback({
				type: "ok",
				text: `Updated ${target.displayName}'s role to ${nextRole}.`
			});
			if (user && profile) {
				void logAdminActivity({
					actorId: user.uid,
					actorName: profile.displayName,
					action: `Changed user role to ${nextRole}`,
					entityType: "user",
					entityLabel: `${target.displayName} (${target.email})`
				});
			}
		} catch {
			setFeedback({
				type: "err",
				text: "Could not update role. Check Firestore permissions."
			});
		} finally {
			setBusyUid(null);
		}
	};
	const renderCell = (allowed) => allowed ? <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--ok)]/15 text-[var(--ok)]">
		<Check className="h-3.5 w-3.5" />
	</span> : <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--bg)] text-[var(--mu)]">
		<Minus className="h-3.5 w-3.5" />
	</span>;
	return <div className="space-y-8">
		<div>
			<h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
				Admin Roles & Permissions
			</h1>
			<p className="mt-1 text-sm text-[var(--mu)]">
				Review RBAC capabilities enforced by Firestore rules and assign roles across registered accounts.
			</p>
		</div>

		{feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
			{feedback.text}
		</div>}

		{/* RBAC Matrix */}
		<section className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] overflow-hidden">
			<div className="flex items-center justify-between px-6 py-4 border-b border-[var(--bd)]">
				<div>
					<h2 className="text-base font-bold text-[var(--tx)]">Permission Matrix</h2>
					<p className="text-xs text-[var(--mu)] mt-0.5">
						Access scope for Student, Teacher, and Administrator roles.
					</p>
				</div>
				<ShieldCheck className="h-5 w-5 text-[var(--ac)]" />
			</div>
			<div className="overflow-x-auto">
				<table className="w-full min-w-[680px] text-left text-sm">
					<thead>
						<tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
							<th className="px-5 py-3">Module</th>
							<th className="px-4 py-3">Capability</th>
							<th className="px-4 py-3 text-center">Student</th>
							<th className="px-4 py-3 text-center">Teacher</th>
							<th className="px-5 py-3 text-center">Admin</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-[var(--bd)]">
						{PERMISSION_MATRIX.map((row) => <tr key={row.capability} className="hover:bg-[var(--bg)]/50">
							<td className="px-5 py-3 text-xs font-bold text-[var(--tx)]">{row.module}</td>
							<td className="px-4 py-3 text-xs text-[var(--mu)]">{row.capability}</td>
							<td className="px-4 py-3 text-center">{renderCell(row.student)}</td>
							<td className="px-4 py-3 text-center">{renderCell(row.teacher)}</td>
							<td className="px-5 py-3 text-center">{renderCell(row.admin)}</td>
						</tr>)}
					</tbody>
				</table>
			</div>
		</section>

		{/* Role Assignment Table */}
		<section className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] overflow-hidden">
			<div className="px-6 py-4 border-b border-[var(--bd)]">
				<h2 className="text-base font-bold text-[var(--tx)]">
					Account Role Assignment ({users.length})
				</h2>
				<p className="text-xs text-[var(--mu)] mt-0.5">
					Changes update Firestore role documents atomically (`users`, `teachers`, `admins`).
				</p>
			</div>

			{loading ? <div className="flex items-center gap-2 p-10 text-sm text-[var(--mu)]">
				<Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
				Loading accounts…
			</div> : <div className="overflow-x-auto">
				<table className="w-full min-w-[660px] text-left text-sm">
					<thead>
						<tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
							<th className="px-5 py-3">User</th>
							<th className="px-4 py-3">Track</th>
							<th className="px-4 py-3">Current Role</th>
							<th className="px-5 py-3 text-right">Assign Role</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-[var(--bd)]">
						{users.map((u) => {
							const isSelf = user?.uid === u.uid;
							return <tr key={u.uid} className="hover:bg-[var(--bg)]/50">
								<td className="px-5 py-3">
									<p className="font-semibold text-[var(--tx)]">
										{u.displayName}{" "}
										{isSelf && <span className="ml-1 text-[10px] font-bold text-[var(--ok)]">(You)</span>}
									</p>
									<p className="text-[11px] text-[var(--mu)]">{u.email}</p>
								</td>
								<td className="px-4 py-3 text-xs text-[var(--mu)]">{u.track}</td>
								<td className="px-4 py-3">
									<span className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${u.role === "admin" ? "border-[var(--pr)]/30 bg-[var(--pr)]/10 text-[var(--pr)]" : u.role === "teacher" ? "border-[var(--ac)]/30 bg-[var(--ac)]/10 text-[var(--ac)]" : "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]"}`}>
										{u.role}
									</span>
								</td>
								<td className="px-5 py-3 text-right">
									<select value={u.role} disabled={busyUid === u.uid} aria-label={`Assign role for ${u.displayName}`} onChange={(e) => handleRoleChange(u, e.target.value)} className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--tx)]">
										<option value="student">Student</option>
										<option value="teacher">Teacher</option>
										<option value="admin">Admin</option>
									</select>
								</td>
							</tr>;
						})}
					</tbody>
				</table>
			</div>}
		</section>
	</div>;
}
