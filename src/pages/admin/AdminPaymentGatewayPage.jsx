import { useEffect, useState } from "react";
import { CreditCard, Loader2, Save, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { logAdminActivity } from "../../services/adminExtendedService";
import { getAdminPaymentMethods, savePaymentMethod } from "../../services/lmsService";
const DEFAULT_GATEWAYS = [
	{
		id: "bkash",
		label: "bKash",
		logoUrl: "",
		accountNumber: "",
		accountType: "merchant",
		instructions: "Send exact course fee via bKash Payment and submit the TrxID on enrollment.",
		isEnabled: false,
		accentClass: "text-pink-600 dark:text-pink-400"
	},
	{
		id: "nagad",
		label: "Nagad",
		logoUrl: "",
		accountNumber: "",
		accountType: "merchant",
		instructions: "Complete Nagad payment to the merchant number and enter your transaction reference.",
		isEnabled: false,
		accentClass: "text-orange-600 dark:text-orange-400"
	},
	{
		id: "rocket",
		label: "Rocket (DBBL)",
		logoUrl: "",
		accountNumber: "",
		accountType: "personal",
		instructions: "Transfer fee using Rocket Send Money and provide the 10-digit TrxID.",
		isEnabled: false,
		accentClass: "text-purple-600 dark:text-purple-400"
	}
];
export function AdminPaymentGatewayPage({ embedded = false }) {
	const { user, profile } = useAuth();
	const [gateways, setGateways] = useState(DEFAULT_GATEWAYS);
	const [loading, setLoading] = useState(true);
	const [savingId, setSavingId] = useState(null);
	const [feedback, setFeedback] = useState(null);
	useEffect(() => {
		let active = true;
		getAdminPaymentMethods().then((settings) => {
			if (!active) return;
			const map = new Map(settings.map((s) => [s.code, s]));
			setGateways(DEFAULT_GATEWAYS.map((gw) => {
				const saved = map.get(gw.id);
				if (!saved) return gw;
				return {
					...gw,
					label: saved.name ?? gw.label,
					logoUrl: saved.logo_url ?? "",
					accountNumber: saved.account_number ?? "",
					accountType: saved.account_type ?? gw.accountType,
					instructions: saved.instructions ?? "",
					isEnabled: saved.is_enabled,
				};
			}));
		}).catch(() => {
			// Keep defaults if none saved yet
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const updateGatewayField = (id, field, value) => {
		setGateways((prev) => prev.map((g) => g.id === id ? {
			...g,
			[field]: value
		} : g));
	};
	const handleSave = async (gw) => {
		setSavingId(gw.id);
		setFeedback(null);
		try {
			await savePaymentMethod(gw.id, {
				name: gw.label.trim(),
				logo_url: gw.logoUrl.trim(),
				account_number: gw.accountNumber.trim(),
				account_type: gw.accountType,
				instructions: gw.instructions.trim(),
				is_enabled: gw.isEnabled,
			});
			setFeedback({
				type: "ok",
				text: `${gw.label} configuration saved.`
			});
			if (user && profile) {
				void logAdminActivity({
					actorId: user.uid,
					actorName: profile.displayName,
					action: "Updated payment gateway",
					entityType: "gateway",
					entityLabel: `${gw.label} (${gw.isEnabled ? "enabled" : "disabled"})`
				});
			}
		} catch (error) {
			setFeedback({
				type: "err",
				text: error.response?.data?.message || `Could not save ${gw.label} configuration.`
			});
		} finally {
			setSavingId(null);
		}
	};
	return <div className="space-y-6">
		{!embedded && <div>
			<h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
				Payment Gateways
			</h1>
			<p className="mt-1 text-sm text-[var(--mu)]">
				Configure mobile payment logos, account numbers, account types and checkout instructions.
			</p>
		</div>}

		<div className="flex items-start gap-3 rounded-xl border border-[var(--ac)]/30 bg-[var(--ac)]/10 p-4 text-xs text-[var(--tx)]">
			<ShieldCheck className="h-4 w-4 text-[var(--ac)] shrink-0 mt-0.5" />
			<p className="leading-relaxed">
				<strong className="font-bold">Manual payment:</strong> Students use the configured number and submit their transaction ID. Approve payments from the Payments page.
			</p>
		</div>

		{feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
			{feedback.text}
		</div>}

		{loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
			<Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
			Loading gateway configurations…
		</div> : <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
			{gateways.map((gw) => <section key={gw.id} className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 space-y-4">
				<div className="flex items-center justify-between gap-3">
					<div className="flex items-center gap-2.5">
						{gw.logoUrl ? <img src={gw.logoUrl} alt={gw.label} className="h-8 w-8 rounded object-contain" /> : <CreditCard className={`h-5 w-5 ${gw.accentClass}`} />}
						<div>
							<h2 className="text-base font-bold text-[var(--tx)]">{gw.label}</h2>
							<p className="text-[11px] text-[var(--mu)] uppercase font-semibold">{gw.id}</p>
						</div>
					</div>

					<label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--tx)] cursor-pointer">
						<input type="checkbox" checked={gw.isEnabled} onChange={(e) => updateGatewayField(gw.id, "isEnabled", e.target.checked)} className="accent-[var(--ok)]" />
						{gw.isEnabled ? "Enabled" : "Disabled"}
					</label>
				</div>

				<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Account / Merchant Number
						</label>
						<input type="text" value={gw.accountNumber} onChange={(e) => updateGatewayField(gw.id, "accountNumber", e.target.value)} placeholder="017XXXXXXXX" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--tx)] font-mono" />
					</div>
					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">Logo URL or local path</label>
						<input type="text" value={gw.logoUrl} onChange={(e) => updateGatewayField(gw.id, "logoUrl", e.target.value)} placeholder="/payment-logos/bkash.png" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--tx)]" />
					</div>

					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Account Type
						</label>
						<select value={gw.accountType} onChange={(e) => updateGatewayField(gw.id, "accountType", e.target.value)} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--tx)]">
							<option value="merchant">Merchant</option>
							<option value="personal">Personal</option>
							<option value="agent">Agent</option>
						</select>
					</div>
				</div>

				<div>
					<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
						Checkout Instructions
					</label>
					<textarea rows={2} value={gw.instructions} onChange={(e) => updateGatewayField(gw.id, "instructions", e.target.value)} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--tx)] resize-none" />
				</div>

				<div className="flex justify-end">
					<button type="button" disabled={savingId === gw.id} onClick={() => handleSave(gw)} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ac)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
						{savingId === gw.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
						Save {gw.label}
					</button>
				</div>
			</section>)}
		</div>}
	</div>;
}
