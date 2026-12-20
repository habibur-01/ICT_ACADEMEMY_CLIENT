import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Award, CheckCircle2, Loader2, Save, Sparkles } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { fetchAllEnrollments, fetchAllUsers } from "../../services/lmsService";
import { fetchAllCertificates, fetchPlatformSettings, issueCertificateRecord, logAdminActivity, savePlatformSetting } from "../../services/adminExtendedService";
const DEFAULT_CONFIG = {
	minCompletionPercent: 80,
	requirePaid: true,
	autoIssueEnabled: false
};
export function AdminAutoCertificatesPage() {
	const { user, profile } = useAuth();
	const [config, setConfig] = useState(DEFAULT_CONFIG);
	const [enrollments, setEnrollments] = useState([]);
	const [users, setUsers] = useState([]);
	const [certificates, setCertificates] = useState([]);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [issuing, setIssuing] = useState(false);
	const [feedback, setFeedback] = useState(null);
	useEffect(() => {
		let active = true;
		Promise.all([
			fetchPlatformSettings().catch(() => []),
			fetchAllEnrollments().catch(() => []),
			fetchAllUsers().catch(() => []),
			fetchAllCertificates().catch(() => [])
		]).then(([settings, enrList, userList, certList]) => {
			if (!active) return;
			const rule = settings.find((s) => s.id === "cert_automation");
			if (rule) {
				try {
					const parsed = JSON.parse(rule.valueJson);
					setConfig({
						minCompletionPercent: typeof parsed.minCompletionPercent === "number" ? Math.min(100, Math.max(0, parsed.minCompletionPercent)) : DEFAULT_CONFIG.minCompletionPercent,
						requirePaid: typeof parsed.requirePaid === "boolean" ? parsed.requirePaid : DEFAULT_CONFIG.requirePaid,
						autoIssueEnabled: rule.isEnabled
					});
				} catch {
					setConfig({
						...DEFAULT_CONFIG,
						autoIssueEnabled: rule.isEnabled
					});
				}
			}
			setEnrollments(enrList);
			setUsers(userList);
			setCertificates(certList);
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const userMap = useMemo(() => new Map(users.map((u) => [u.uid, u])), [users]);
	const issuedKeys = useMemo(() => {
		const set = new Set();
		for (const c of certificates) {
			if (c.status === "issued") {
				set.add(`${c.studentId}::${c.courseId}`);
			}
		}
		return set;
	}, [certificates]);
	const eligibleEnrollments = useMemo(() => {
		return enrollments.filter((enr) => {
			if (issuedKeys.has(`${enr.studentId}::${enr.courseId}`)) return false;
			if (config.requirePaid && enr.paymentStatus !== "paid") return false;
			return enr.progressPercent >= config.minCompletionPercent;
		});
	}, [
		enrollments,
		issuedKeys,
		config.minCompletionPercent,
		config.requirePaid
	]);
	const handleSaveRules = async (e) => {
		e.preventDefault();
		setSaving(true);
		setFeedback(null);
		const minPct = Math.min(100, Math.max(0, Math.round(config.minCompletionPercent)));
		try {
			await savePlatformSetting("cert_automation", {
				key: "cert_automation",
				label: "Automated Certificate Rules",
				valueJson: JSON.stringify({
					minCompletionPercent: minPct,
					requirePaid: config.requirePaid,
					autoIssueEnabled: config.autoIssueEnabled
				}),
				isEnabled: config.autoIssueEnabled
			});
			setConfig((prev) => ({
				...prev,
				minCompletionPercent: minPct
			}));
			setFeedback({
				type: "ok",
				text: "Automation rules saved successfully."
			});
			if (user && profile) {
				void logAdminActivity({
					actorId: user.uid,
					actorName: profile.displayName,
					action: "Updated certificate automation rules",
					entityType: "setting",
					entityLabel: `Min ${minPct}% · Paid required: ${config.requirePaid ? "Yes" : "No"}`
				});
			}
		} catch {
			setFeedback({
				type: "err",
				text: "Could not save automation rules."
			});
		} finally {
			setSaving(false);
		}
	};
	const handleAutoIssueBatch = async () => {
		if (eligibleEnrollments.length === 0) return;
		setIssuing(true);
		setFeedback(null);
		let issuedCount = 0;
		const newlyIssued = [];
		try {
			for (const enr of eligibleEnrollments) {
				const student = userMap.get(enr.studentId);
				const created = await issueCertificateRecord({
					studentId: enr.studentId,
					studentName: student?.displayName ?? "Student",
					courseId: enr.courseId,
					courseTitle: enr.courseTitle,
					track: enr.track,
					completionPercent: enr.progressPercent,
					source: "automated"
				});
				newlyIssued.push(created);
				issuedCount += 1;
			}
			setCertificates((prev) => [...newlyIssued, ...prev]);
			setFeedback({
				type: "ok",
				text: `Automatically issued ${issuedCount} certificate${issuedCount === 1 ? "" : "s"}.`
			});
			if (user && profile) {
				void logAdminActivity({
					actorId: user.uid,
					actorName: profile.displayName,
					action: "Auto-issued eligible certificates",
					entityType: "certificate",
					entityLabel: `${issuedCount} certificates issued`
				});
			}
		} catch {
			if (newlyIssued.length > 0) {
				setCertificates((prev) => [...newlyIssued, ...prev]);
			}
			setFeedback({
				type: "err",
				text: `Stopped after issuing ${issuedCount} certificate${issuedCount === 1 ? "" : "s"}.`
			});
		} finally {
			setIssuing(false);
		}
	};
	return <div className="space-y-6">
		<div className="flex flex-wrap items-end justify-between gap-4">
			<div>
				<h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
					Automated Certificates
				</h1>
				<p className="mt-1 text-sm text-[var(--mu)]">
					Define eligibility rules and batch-issue completion certificates for qualifying students.
				</p>
			</div>

			<Link to="/admin/certificates" className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-3.5 py-2 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)]">
				← Issued Certificates
			</Link>
		</div>

		{feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
			{feedback.text}
		</div>}

		{loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
			<Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
			Loading automation rules…
		</div> : <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
			<form onSubmit={handleSaveRules} className="lg:col-span-2 rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 space-y-5 h-fit">
				<div>
					<h2 className="text-base font-bold text-[var(--tx)]">Eligibility Rules</h2>
					<p className="text-xs text-[var(--mu)] mt-0.5">
						Stored in platform settings and applied when running batch issuance.
					</p>
				</div>

				<div>
					<label className="block text-xs font-semibold text-[var(--tx)] mb-1.5">
						Minimum Course Completion (%)
					</label>
					<div className="flex items-center gap-3">
						<input type="range" min={0} max={100} step={5} value={config.minCompletionPercent} onChange={(e) => setConfig((prev) => ({
							...prev,
							minCompletionPercent: Number(e.target.value)
						}))} className="flex-1 accent-[var(--ac)]" />
						<span className="w-12 rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-2 py-1 text-center text-xs font-bold text-[var(--tx)] tabular-nums">
							{config.minCompletionPercent}%
						</span>
					</div>
				</div>

				<label className="flex items-start gap-3 rounded-xl border border-[var(--bd)] bg-[var(--bg)] p-3.5 cursor-pointer">
					<input type="checkbox" checked={config.requirePaid} onChange={(e) => setConfig((prev) => ({
						...prev,
						requirePaid: e.target.checked
					}))} className="mt-0.5 accent-[var(--ok)]" />
					<div>
						<p className="text-xs font-bold text-[var(--tx)]">Require Verified Paid Enrollment</p>
						<p className="text-[11px] text-[var(--mu)] mt-0.5">
							Skip pending or refunded enrollments during automated certificate issuance.
						</p>
					</div>
				</label>

				<label className="flex items-start gap-3 rounded-xl border border-[var(--bd)] bg-[var(--bg)] p-3.5 cursor-pointer">
					<input type="checkbox" checked={config.autoIssueEnabled} onChange={(e) => setConfig((prev) => ({
						...prev,
						autoIssueEnabled: e.target.checked
					}))} className="mt-0.5 accent-[var(--ok)]" />
					<div>
						<p className="text-xs font-bold text-[var(--tx)]">Enable Automation Policy</p>
						<p className="text-[11px] text-[var(--mu)] mt-0.5">
							Marks automated issuance active for admins running scheduled verification.
						</p>
					</div>
				</label>

				<button type="submit" disabled={saving} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--ac)] hover:opacity-90 px-4 py-2.5 text-xs font-semibold text-white">
					{saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
					Save Rules
				</button>
			</form>

			<section className="lg:col-span-3 rounded-2xl border border-[var(--bd)] bg-[var(--cd)] overflow-hidden flex flex-col">
				<div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[var(--bd)]">
					<div>
						<h2 className="text-base font-bold text-[var(--tx)]">
							Eligible Students ({eligibleEnrollments.length})
						</h2>
						<p className="text-xs text-[var(--mu)] mt-0.5">
							Enrollments meeting ≥ {config.minCompletionPercent}% completion
							{config.requirePaid ? " with paid status" : ""} and no active certificate yet.
						</p>
					</div>

					<button type="button" disabled={issuing || eligibleEnrollments.length === 0} onClick={handleAutoIssueBatch} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ok)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">
						{issuing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
						Auto-Issue Eligible ({eligibleEnrollments.length})
					</button>
				</div>

				{eligibleEnrollments.length === 0 ? <div className="flex-1 flex flex-col items-center justify-center py-16 px-6 text-center">
					<CheckCircle2 className="h-8 w-8 text-[var(--ok)] mb-2" />
					<p className="text-sm font-semibold text-[var(--tx)]">No pending eligible students</p>
					<p className="text-xs text-[var(--mu)] mt-1">
						All qualifying enrollments already have active certificates, or try lowering the threshold.
					</p>
				</div> : <div className="overflow-x-auto">
					<table className="w-full min-w-[540px] text-left text-sm">
						<thead>
							<tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
								<th className="px-5 py-3">Student</th>
								<th className="px-4 py-3">Course</th>
								<th className="px-4 py-3 text-center">Progress</th>
								<th className="px-5 py-3 text-right">Payment</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-[var(--bd)]">
							{eligibleEnrollments.map((enr) => {
								const student = userMap.get(enr.studentId);
								return <tr key={enr.id} className="hover:bg-[var(--bg)]/50">
									<td className="px-5 py-3">
										<p className="font-semibold text-[var(--tx)]">
											{student?.displayName ?? "Student"}
										</p>
										<p className="text-[11px] text-[var(--mu)]">{student?.email ?? enr.studentId}</p>
									</td>
									<td className="px-4 py-3 text-xs text-[var(--tx)]">
										{enr.courseTitle} ({enr.track})
									</td>
									<td className="px-4 py-3 text-center">
										<span className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ok)] tabular-nums">
											<Award className="h-3.5 w-3.5" />
											{enr.progressPercent}%
										</span>
									</td>
									<td className="px-5 py-3 text-right text-xs font-semibold capitalize text-[var(--mu)]">
										{enr.paymentStatus}
									</td>
								</tr>;
							})}
						</tbody>
					</table>
				</div>}
			</section>
		</div>}
	</div>;
}
