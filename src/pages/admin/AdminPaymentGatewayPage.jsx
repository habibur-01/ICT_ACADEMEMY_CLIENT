import { useEffect, useState } from "react";
import { CreditCard, Loader2, Save, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { fetchPlatformSettings, logAdminActivity, savePlatformSetting } from "../../services/adminExtendedService";
const DEFAULT_GATEWAYS = [
	{
		id: "gw_bkash",
		label: "bKash",
		accountNumber: "",
		accountType: "Merchant",
		mode: "sandbox",
		instructions: "Send exact course fee via bKash Payment and submit the TrxID on enrollment.",
		isEnabled: true,
		accentClass: "text-pink-600 dark:text-pink-400"
	},
	{
		id: "gw_nagad",
		label: "Nagad",
		accountNumber: "",
		accountType: "Merchant",
		mode: "sandbox",
		instructions: "Complete Nagad payment to the merchant number and enter your transaction reference.",
		isEnabled: true,
		accentClass: "text-orange-600 dark:text-orange-400"
	},
	{
		id: "gw_rocket",
		label: "Rocket (DBBL)",
		accountNumber: "",
		accountType: "Personal",
		mode: "sandbox",
		instructions: "Transfer fee using Rocket Send Money and provide the 10-digit TrxID.",
		isEnabled: false,
		accentClass: "text-purple-600 dark:text-purple-400"
	},
	{
		id: "gw_sslcommerz",
		label: "SSLCommerz / Card",
		accountNumber: "",
		accountType: "Merchant",
		mode: "sandbox",
		instructions: "Configure public Store ID reference here. Keep API passwords in server env variables.",
		isEnabled: false,
		accentClass: "text-[var(--ac)]"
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
		fetchPlatformSettings().then((settings) => {
			if (!active) return;
			const map = new Map(settings.map((s) => [s.id, s]));
			setGateways(DEFAULT_GATEWAYS.map((gw) => {
				const saved = map.get(gw.id);
				if (!saved) return gw;
				try {
					const parsed = JSON.parse(saved.valueJson);
					return {
						...gw,
						accountNumber: parsed.accountNumber ?? gw.accountNumber,
						accountType: parsed.accountType === "Personal" || parsed.accountType === "Merchant" || parsed.accountType === "Agent" ? parsed.accountType : gw.accountType,
						mode: parsed.mode === "live" ? "live" : "sandbox",
						instructions: parsed.instructions ?? gw.instructions,
						isEnabled: saved.isEnabled
					};
				} catch {
					return {
						...gw,
						isEnabled: saved.isEnabled
					};
				}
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
			await savePlatformSetting(gw.id, {
				key: gw.id,
				label: `${gw.label} Gateway`,
				valueJson: JSON.stringify({
					accountNumber: gw.accountNumber.trim(),
					accountType: gw.accountType,
					mode: gw.mode,
					instructions: gw.instructions.trim()
				}),
				isEnabled: gw.isEnabled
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
					entityLabel: `${gw.label} (${gw.mode} · ${gw.isEnabled ? "enabled" : "disabled"})`
				});
			}
		} catch {
			setFeedback({
				type: "err",
				text: `Could not save ${gw.label} configuration.`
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
				Manage non-secret merchant accounts, payment instructions, and sandbox/live mode for local gateways.
			</p>
		</div>}

		<div className="flex items-start gap-3 rounded-xl border border-[var(--ac)]/30 bg-[var(--ac)]/10 p-4 text-xs text-[var(--tx)]">
			<ShieldCheck className="h-4 w-4 text-[var(--ac)] shrink-0 mt-0.5" />
			<p className="leading-relaxed">
				<strong className="font-bold">Security note:</strong> Only non-secret checkout configuration
				(merchant/store numbers, instructions, enabled toggles) is stored in Firestore. Secret API
				keys and store passwords must remain in server-side environment variables only.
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
						<CreditCard className={`h-5 w-5 ${gw.accentClass}`} />
						<div>
							<h2 className="text-base font-bold text-[var(--tx)]">{gw.label}</h2>
							<p className="text-[11px] text-[var(--mu)] uppercase font-semibold">
								{gw.mode} mode
							</p>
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
							{gw.id === "gw_sslcommerz" ? "Public Store ID" : "Account / Merchant Number"}
						</label>
						<input type="text" value={gw.accountNumber} onChange={(e) => updateGatewayField(gw.id, "accountNumber", e.target.value)} placeholder={gw.id === "gw_sslcommerz" ? "ictacademy_live" : "017XXXXXXXX"} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--tx)] font-mono" />
					</div>

					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Account Type
						</label>
						<select value={gw.accountType} onChange={(e) => updateGatewayField(gw.id, "accountType", e.target.value)} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--tx)]">
							<option value="Merchant">Merchant</option>
							<option value="Personal">Personal</option>
							<option value="Agent">Agent</option>
						</select>
					</div>
				</div>

				<div>
					<label className="block text-xs font-semibold text-[var(--tx)] mb-1">Mode</label>
					<div className="flex items-center gap-2">
						{["sandbox", "live"].map((mode) => <button key={mode} type="button" onClick={() => updateGatewayField(gw.id, "mode", mode)} className={`rounded-lg border px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${gw.mode === mode ? mode === "live" ? "border-[var(--ok)] bg-[var(--ok)]/10 text-[var(--ok)]" : "border-[var(--ac)] bg-[var(--ac)]/10 text-[var(--ac)]" : "border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)]"}`}>
							{mode}
						</button>)}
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
