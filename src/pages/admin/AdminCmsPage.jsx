import { useEffect, useState } from "react";
import { FileText, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { deleteCmsSection, fetchCmsSections, logAdminActivity, saveCmsSection } from "../../services/adminExtendedService";
import { confirmAction } from "../../utils/alert";
const PRESET_SECTIONS = [
	{
		id: "hero_banner",
		sectionKey: "hero_banner",
		title: "শেখা হোক আনন্দে! ICT-তে A+ এখন হাতের মুঠোয়",
		content: "SSC, HSC ও Admission ICT এর সম্পূর্ণ প্রস্তুতি: লাইভ ক্লাস, রেকর্ডেড লেকচার, আনলিমিটেড MCQ প্র্যাকটিস ও ২৪ ঘণ্টা ডাউট সলভ।",
		ctaLabel: "কোর্স দেখুন",
		ctaUrl: "/courses",
		isActive: true
	},
	{
		id: "announcement_bar",
		sectionKey: "announcement_bar",
		title: "নতুন ব্যাচে ভর্তি চলছে",
		content: "প্রথম ১০০ জনের জন্য ২৫% ছাড় · হেল্পলাইন: ০১৭XX-XXXXXX",
		ctaLabel: "ভর্তি হন",
		ctaUrl: "/register",
		isActive: true
	},
	{
		id: "helpline_info",
		sectionKey: "helpline_info",
		title: "Support Helpline",
		content: "সকাল ৯টা থেকে রাত ১০টা পর্যন্ত কল বা WhatsApp করুন।",
		ctaLabel: "হেল্পলাইন",
		ctaUrl: "tel:+8801700000000",
		isActive: true
	}
];
const EMPTY_FORM = {
	id: "",
	sectionKey: "",
	title: "",
	content: "",
	ctaLabel: "",
	ctaUrl: "",
	isActive: true
};
export function AdminCmsPage() {
	const { user, profile } = useAuth();
	const [sections, setSections] = useState([]);
	const [loading, setLoading] = useState(true);
	const [modalOpen, setModalOpen] = useState(false);
	const [isEditingExisting, setIsEditingExisting] = useState(false);
	const [saving, setSaving] = useState(false);
	const [busyId, setBusyId] = useState(null);
	const [feedback, setFeedback] = useState(null);
	const [form, setForm] = useState(EMPTY_FORM);
	useEffect(() => {
		let active = true;
		fetchCmsSections().then((list) => {
			if (active) setSections(list);
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const openCreate = (preset) => {
		setIsEditingExisting(false);
		setForm(preset ? { ...preset } : EMPTY_FORM);
		setModalOpen(true);
	};
	const openEdit = (sec) => {
		setIsEditingExisting(true);
		setForm({
			id: sec.id,
			sectionKey: sec.sectionKey,
			title: sec.title,
			content: sec.content,
			ctaLabel: sec.ctaLabel,
			ctaUrl: sec.ctaUrl,
			isActive: sec.isActive
		});
		setModalOpen(true);
	};
	const handleSave = async (e) => {
		e.preventDefault();
		const rawKey = (form.sectionKey || form.id || form.title).trim().toLowerCase().replace(/[^a-z0-9_-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 64);
		if (!rawKey) return;
		setSaving(true);
		setFeedback(null);
		const payload = {
			sectionKey: rawKey,
			title: form.title,
			content: form.content,
			ctaLabel: form.ctaLabel,
			ctaUrl: form.ctaUrl,
			isActive: form.isActive
		};
		try {
			await saveCmsSection(rawKey, payload);
			setSections((prev) => {
				const exists = prev.some((s) => s.id === rawKey);
				const record = {
					id: rawKey,
					...payload,
					updatedAt: null
				};
				return exists ? prev.map((s) => s.id === rawKey ? record : s) : [record, ...prev];
			});
			setModalOpen(false);
			setFeedback({
				type: "ok",
				text: `CMS section "${rawKey}" saved.`
			});
			if (user && profile) {
				void logAdminActivity({
					actorId: user.uid,
					actorName: profile.displayName,
					action: isEditingExisting ? "Updated CMS section" : "Created CMS section",
					entityType: "cms",
					entityLabel: rawKey
				});
			}
		} catch {
			setFeedback({
				type: "err",
				text: "Could not save CMS section."
			});
		} finally {
			setSaving(false);
		}
	};
	const handleDelete = async (sec) => {
		const res = await confirmAction({
			title: `Delete "${sec.sectionKey}"?`,
			text: "This CMS section will be permanently removed.",
			confirmButtonText: "Delete"
		});
		if (!res.isConfirmed) return;
		setBusyId(sec.id);
		setFeedback(null);
		try {
			await deleteCmsSection(sec.id);
			setSections((prev) => prev.filter((s) => s.id !== sec.id));
			setFeedback({
				type: "ok",
				text: `Deleted CMS section "${sec.sectionKey}".`
			});
			if (user && profile) {
				void logAdminActivity({
					actorId: user.uid,
					actorName: profile.displayName,
					action: "Deleted CMS section",
					entityType: "cms",
					entityLabel: sec.sectionKey
				});
			}
		} catch {
			setFeedback({
				type: "err",
				text: "Could not delete CMS section."
			});
		} finally {
			setBusyId(null);
		}
	};
	const missingPresets = PRESET_SECTIONS.filter((preset) => !sections.some((s) => s.id === preset.id));
	return <div className="space-y-6">
		<div className="flex flex-wrap items-end justify-between gap-4">
			<div>
				<h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
					CMS Management
				</h1>
				<p className="mt-1 text-sm text-[var(--mu)]">
					Manage landing page hero copy, announcement bar, helpline block, and custom content sections.
				</p>
			</div>

			<button type="button" onClick={() => openCreate()} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
				<Plus className="h-4 w-4" />
				New Section
			</button>
		</div>

		{feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
			{feedback.text}
		</div>}

		{missingPresets.length > 0 && <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4 flex flex-wrap items-center justify-between gap-3">
			<div>
				<p className="text-xs font-bold text-[var(--tx)]">Quick-add standard sections</p>
				<p className="text-[11px] text-[var(--mu)] mt-0.5">
					Start from default ICTAcademy landing copy and customize it in your database.
				</p>
			</div>
			<div className="flex flex-wrap gap-2">
				{missingPresets.map((preset) => <button key={preset.id} type="button" onClick={() => openCreate(preset)} className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)] font-mono">
					+ {preset.sectionKey}
				</button>)}
			</div>
		</div>}

		{loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
			<Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
			Loading CMS sections…
		</div> : sections.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
			<FileText className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
			<p className="text-sm font-semibold text-[var(--tx)]">No custom CMS sections saved yet</p>
			<p className="text-xs text-[var(--mu)] mt-1">
				Use one of the quick-add presets above or create a custom section.
			</p>
		</div> : <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
			{sections.map((sec) => <article key={sec.id} className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-3">
				<div className="flex items-start justify-between gap-2">
					<div className="min-w-0">
						<div className="flex items-center gap-2 flex-wrap">
							<span className="rounded-md border border-[var(--ac)]/30 bg-[var(--ac)]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--ac)]">
								{sec.sectionKey}
							</span>
							<span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${sec.isActive ? "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]" : "border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)]"}`}>
								{sec.isActive ? "Active" : "Hidden"}
							</span>
						</div>
						<h2 className="mt-2 text-base font-bold text-[var(--tx)]">{sec.title}</h2>
					</div>

					<div className="flex items-center gap-1 shrink-0">
						<button type="button" onClick={() => openEdit(sec)} aria-label={`Edit ${sec.sectionKey}`} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--ac)]">
							<Pencil className="h-3.5 w-3.5" />
						</button>
						<button type="button" disabled={busyId === sec.id} onClick={() => handleDelete(sec)} aria-label={`Delete ${sec.sectionKey}`} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--pr)]">
							<Trash2 className="h-3.5 w-3.5" />
						</button>
					</div>
				</div>

				<p className="text-xs text-[var(--mu)] leading-relaxed">{sec.content}</p>

				{(sec.ctaLabel || sec.ctaUrl) && <div className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-[11px] text-[var(--tx)] flex flex-wrap items-center justify-between gap-2">
					<span className="font-semibold">CTA: {sec.ctaLabel || "—"}</span>
					<span className="font-mono text-[var(--mu)] truncate">{sec.ctaUrl || "—"}</span>
				</div>}
			</article>)}
		</div>}

		{modalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			<div className="fixed inset-0 bg-slate-950/60" onClick={() => setModalOpen(false)} aria-hidden="true" />
			<form onSubmit={handleSave} className="relative z-10 w-full max-w-lg rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl overflow-hidden">
				<div className="flex items-center justify-between px-5 py-4 border-b border-[var(--bd)]">
					<h3 className="text-base font-bold text-[var(--tx)]">
						{isEditingExisting ? "Edit CMS Section" : "Save CMS Section"}
					</h3>
					<button type="button" onClick={() => setModalOpen(false)} className="p-1 text-[var(--mu)] hover:text-[var(--tx)]">
						<X className="h-4 w-4" />
					</button>
				</div>
				<div className="p-5 space-y-3.5">
					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Section Key
						</label>
						<input required disabled={isEditingExisting} value={form.sectionKey} onChange={(e) => setForm({
							...form,
							sectionKey: e.target.value
						})} placeholder="hero_banner" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] font-mono disabled:opacity-60" />
					</div>
					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">Title</label>
						<input required value={form.title} onChange={(e) => setForm({
							...form,
							title: e.target.value
						})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
					</div>
					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">Content</label>
						<textarea rows={3} required value={form.content} onChange={(e) => setForm({
							...form,
							content: e.target.value
						})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] resize-none" />
					</div>
					<div className="grid grid-cols-2 gap-3">
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
								CTA Label
							</label>
							<input value={form.ctaLabel} onChange={(e) => setForm({
								...form,
								ctaLabel: e.target.value
							})} placeholder="কোর্স দেখুন" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
						</div>
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
								CTA URL
							</label>
							<input value={form.ctaUrl} onChange={(e) => setForm({
								...form,
								ctaUrl: e.target.value
							})} placeholder="/courses" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
						</div>
					</div>
					<label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--tx)] cursor-pointer">
						<input type="checkbox" checked={form.isActive} onChange={(e) => setForm({
							...form,
							isActive: e.target.checked
						})} className="accent-[var(--ok)]" />
						Visible / active
					</label>
				</div>
				<div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[var(--bd)] bg-[var(--bg)]">
					<button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]">
						Cancel
					</button>
					<button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ok)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
						{saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
						Save Section
					</button>
				</div>
			</form>
		</div>}
	</div>;
}
