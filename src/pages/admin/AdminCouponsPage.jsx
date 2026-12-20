import { useEffect, useState } from "react";
import { Loader2, Pencil, Plus, Tag, Trash2, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { createCoupon, deleteCoupon, fetchCoupons, logAdminActivity, updateCoupon } from "../../services/adminExtendedService";
const EMPTY_FORM = {
	code: "",
	description: "",
	discountType: "percent",
	discountValue: "15",
	minSpend: "0",
	maxUses: "100",
	expiryDate: new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10),
	isActive: true
};
export function AdminCouponsPage() {
	const { user, profile } = useAuth();
	const [coupons, setCoupons] = useState([]);
	const [loading, setLoading] = useState(true);
	const [modalOpen, setModalOpen] = useState(false);
	const [editing, setEditing] = useState(null);
	const [saving, setSaving] = useState(false);
	const [busyId, setBusyId] = useState(null);
	const [deleteTarget, setDeleteTarget] = useState(null);
	const [feedback, setFeedback] = useState(null);
	const [form, setForm] = useState(EMPTY_FORM);
	useEffect(() => {
		let active = true;
		fetchCoupons().then((list) => {
			if (active) setCoupons(list);
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const openCreate = () => {
		setEditing(null);
		setForm(EMPTY_FORM);
		setModalOpen(true);
	};
	const openEdit = (coupon) => {
		setEditing(coupon);
		setForm({
			code: coupon.code,
			description: coupon.description,
			discountType: coupon.discountType,
			discountValue: String(coupon.discountValue),
			minSpend: String(coupon.minSpend),
			maxUses: String(coupon.maxUses),
			expiryDate: coupon.expiryDate,
			isActive: coupon.isActive
		});
		setModalOpen(true);
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		const cleanCode = form.code.trim().toUpperCase().replace(/\s+/g, "");
		if (!cleanCode) return;
		setSaving(true);
		setFeedback(null);
		const payload = {
			code: cleanCode,
			description: form.description,
			discountType: form.discountType,
			discountValue: Math.max(1, Number(form.discountValue) || 1),
			minSpend: Math.max(0, Number(form.minSpend) || 0),
			maxUses: Math.max(1, Number(form.maxUses) || 1),
			expiryDate: form.expiryDate,
			isActive: form.isActive
		};
		try {
			if (editing) {
				await updateCoupon(editing.id, {
					...payload,
					usedCount: editing.usedCount
				});
				setCoupons((prev) => prev.map((c) => c.id === editing.id ? {
					...c,
					...payload
				} : c));
				setFeedback({
					type: "ok",
					text: `Coupon ${cleanCode} updated.`
				});
				if (user && profile) {
					void logAdminActivity({
						actorId: user.uid,
						actorName: profile.displayName,
						action: "Updated coupon",
						entityType: "coupon",
						entityLabel: cleanCode
					});
				}
			} else {
				const created = await createCoupon(payload);
				setCoupons((prev) => [created, ...prev]);
				setFeedback({
					type: "ok",
					text: `Coupon ${created.code} created.`
				});
				if (user && profile) {
					void logAdminActivity({
						actorId: user.uid,
						actorName: profile.displayName,
						action: "Created coupon",
						entityType: "coupon",
						entityLabel: created.code
					});
				}
			}
			setModalOpen(false);
		} catch {
			setFeedback({
				type: "err",
				text: "Could not save coupon."
			});
		} finally {
			setSaving(false);
		}
	};
	const handleToggleActive = async (coupon) => {
		setBusyId(coupon.id);
		const next = !coupon.isActive;
		try {
			await updateCoupon(coupon.id, {
				code: coupon.code,
				description: coupon.description,
				discountType: coupon.discountType,
				discountValue: coupon.discountValue,
				minSpend: coupon.minSpend,
				maxUses: coupon.maxUses,
				usedCount: coupon.usedCount,
				expiryDate: coupon.expiryDate,
				isActive: next
			});
			setCoupons((prev) => prev.map((c) => c.id === coupon.id ? {
				...c,
				isActive: next
			} : c));
		} finally {
			setBusyId(null);
		}
	};
	const confirmDelete = async () => {
		if (!deleteTarget) return;
		setBusyId(deleteTarget.id);
		try {
			await deleteCoupon(deleteTarget.id);
			setCoupons((prev) => prev.filter((c) => c.id !== deleteTarget.id));
			setFeedback({
				type: "ok",
				text: `Coupon ${deleteTarget.code} deleted.`
			});
			if (user && profile) {
				void logAdminActivity({
					actorId: user.uid,
					actorName: profile.displayName,
					action: "Deleted coupon",
					entityType: "coupon",
					entityLabel: deleteTarget.code
				});
			}
		} catch {
			setFeedback({
				type: "err",
				text: "Could not delete coupon."
			});
		} finally {
			setBusyId(null);
			setDeleteTarget(null);
		}
	};
	return <div className="space-y-6">
		<div className="flex flex-wrap items-end justify-between gap-4">
			<div>
				<h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
					Coupon System
				</h1>
				<p className="mt-1 text-sm text-[var(--mu)]">
					Create promotional discount codes, usage caps, minimum spend rules, and expiry dates.
				</p>
			</div>

			<button type="button" onClick={openCreate} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
				<Plus className="h-4 w-4" />
				New Coupon
			</button>
		</div>

		{feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
			{feedback.text}
		</div>}

		{loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
			<Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
			Loading coupons…
		</div> : coupons.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
			<Tag className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
			<p className="text-sm font-semibold text-[var(--tx)]">No coupons created yet</p>
			<p className="text-xs text-[var(--mu)] mt-1">
				Add discount codes like ICT25 or HSC500 for upcoming batches.
			</p>
		</div> : <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
			<table className="w-full min-w-[780px] text-left text-sm">
				<thead>
					<tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
						<th className="px-5 py-3.5">Code</th>
						<th className="px-4 py-3.5">Discount</th>
						<th className="px-4 py-3.5">Min Spend</th>
						<th className="px-4 py-3.5">Usage</th>
						<th className="px-4 py-3.5">Expiry</th>
						<th className="px-4 py-3.5 text-center">Status</th>
						<th className="px-5 py-3.5 text-right">Actions</th>
					</tr>
				</thead>
				<tbody className="divide-y divide-[var(--bd)]">
					{coupons.map((c) => <tr key={c.id} className="hover:bg-[var(--bg)]/50">
						<td className="px-5 py-3.5">
							<p className="font-mono text-xs font-extrabold text-[var(--ac)]">{c.code}</p>
							<p className="text-[11px] text-[var(--mu)] truncate max-w-[200px]">
								{c.description || "Promotional offer"}
							</p>
						</td>
						<td className="px-4 py-3.5 text-xs font-bold text-[var(--tx)] tabular-nums">
							{c.discountType === "percent" ? `${c.discountValue}% off` : `৳${c.discountValue.toLocaleString()} off`}
						</td>
						<td className="px-4 py-3.5 text-xs text-[var(--mu)] tabular-nums">
							৳{c.minSpend.toLocaleString()}
						</td>
						<td className="px-4 py-3.5 text-xs text-[var(--tx)] tabular-nums">
							{c.usedCount} / {c.maxUses}
						</td>
						<td className="px-4 py-3.5 text-xs text-[var(--mu)] tabular-nums">
							{c.expiryDate || "—"}
						</td>
						<td className="px-4 py-3.5 text-center">
							<button type="button" disabled={busyId === c.id} onClick={() => handleToggleActive(c)} className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${c.isActive ? "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]" : "border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)]"}`}>
								{c.isActive ? "Active" : "Inactive"}
							</button>
						</td>
						<td className="px-5 py-3.5 text-right">
							<div className="inline-flex items-center gap-1.5">
								<button type="button" onClick={() => openEdit(c)} aria-label={`Edit ${c.code}`} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--ac)]">
									<Pencil className="h-3.5 w-3.5" />
								</button>
								<button type="button" disabled={busyId === c.id} onClick={() => setDeleteTarget(c)} aria-label={`Delete ${c.code}`} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--pr)]">
									<Trash2 className="h-3.5 w-3.5" />
								</button>
							</div>
						</td>
					</tr>)}
				</tbody>
			</table>
		</div>}

		{modalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			<div className="fixed inset-0 bg-slate-950/60" onClick={() => setModalOpen(false)} aria-hidden="true" />
			<form onSubmit={handleSubmit} className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl overflow-hidden">
				<div className="flex items-center justify-between px-5 py-4 border-b border-[var(--bd)]">
					<h3 className="text-base font-bold text-[var(--tx)]">
						{editing ? "Edit Coupon" : "Create Coupon"}
					</h3>
					<button type="button" onClick={() => setModalOpen(false)} className="p-1 text-[var(--mu)] hover:text-[var(--tx)]">
						<X className="h-4 w-4" />
					</button>
				</div>
				<div className="p-5 space-y-3.5">
					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Coupon Code
						</label>
						<input required value={form.code} onChange={(e) => setForm({
							...form,
							code: e.target.value.toUpperCase()
						})} placeholder="ICT25" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] font-mono uppercase" />
					</div>
					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Description
						</label>
						<input value={form.description} onChange={(e) => setForm({
							...form,
							description: e.target.value
						})} placeholder="First 100 students offer" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
					</div>
					<div className="grid grid-cols-2 gap-3">
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
								Discount Type
							</label>
							<select value={form.discountType} onChange={(e) => setForm({
								...form,
								discountType: e.target.value
							})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]">
								<option value="percent">Percent (%)</option>
								<option value="fixed">Fixed (৳)</option>
							</select>
						</div>
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
								Discount Value
							</label>
							<input type="number" min={1} max={form.discountType === "percent" ? 100 : 5e5} required value={form.discountValue} onChange={(e) => setForm({
								...form,
								discountValue: e.target.value
							})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] tabular-nums" />
						</div>
					</div>
					<div className="grid grid-cols-2 gap-3">
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
								Min Spend (৳)
							</label>
							<input type="number" min={0} value={form.minSpend} onChange={(e) => setForm({
								...form,
								minSpend: e.target.value
							})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] tabular-nums" />
						</div>
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
								Max Uses
							</label>
							<input type="number" min={1} value={form.maxUses} onChange={(e) => setForm({
								...form,
								maxUses: e.target.value
							})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] tabular-nums" />
						</div>
					</div>
					<div className="grid grid-cols-2 gap-3 items-end">
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
								Expiry Date
							</label>
							<input type="date" required value={form.expiryDate} onChange={(e) => setForm({
								...form,
								expiryDate: e.target.value
							})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
						</div>
						<label className="inline-flex items-center gap-2 pb-2 text-xs font-semibold text-[var(--tx)] cursor-pointer">
							<input type="checkbox" checked={form.isActive} onChange={(e) => setForm({
								...form,
								isActive: e.target.checked
							})} className="accent-[var(--ok)]" />
							Active immediately
						</label>
					</div>
				</div>
				<div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[var(--bd)] bg-[var(--bg)]">
					<button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]">
						Cancel
					</button>
					<button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ok)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
						{saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
						{editing ? "Update Coupon" : "Create Coupon"}
					</button>
				</div>
			</form>
		</div>}

		{deleteTarget && <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			<div className="fixed inset-0 bg-slate-950/60" onClick={() => setDeleteTarget(null)} aria-hidden="true" />
			<div className="relative z-10 w-full max-w-sm rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 shadow-2xl space-y-4">
				<h3 className="text-base font-bold text-[var(--tx)]">Delete Coupon?</h3>
				<p className="text-xs text-[var(--mu)]">
					Remove coupon <strong className="font-mono text-[var(--tx)]">{deleteTarget.code}</strong>{" "}
					permanently?
				</p>
				<div className="flex justify-end gap-2">
					<button type="button" onClick={() => setDeleteTarget(null)} className="rounded-lg border border-[var(--bd)] px-3.5 py-1.5 text-xs font-semibold text-[var(--tx)]">
						Cancel
					</button>
					<button type="button" onClick={confirmDelete} disabled={busyId === deleteTarget.id} className="rounded-lg bg-[var(--pr)] px-3.5 py-1.5 text-xs font-semibold text-white">
						Delete
					</button>
				</div>
			</div>
		</div>}
	</div>;
}
