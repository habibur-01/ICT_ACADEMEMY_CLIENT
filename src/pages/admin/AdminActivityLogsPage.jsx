import { useEffect, useMemo, useState } from "react";
import { Download, History, Loader2, Search, Trash2 } from "lucide-react";
import { downloadCsv } from "../../lib/csv";
import { deleteActivityLog, fetchActivityLogs } from "../../services/adminExtendedService";
import { FormInput, SelectField } from "../../components/ui";
import { confirmAction } from "../../utils/alert";
export function AdminActivityLogsPage() {
	const [logs, setLogs] = useState([]);
	const [loading, setLoading] = useState(true);
	const [busyId, setBusyId] = useState(null);
	const [searchTerm, setSearchTerm] = useState("");
	const [entityFilter, setEntityFilter] = useState("all");
	const [feedback, setFeedback] = useState(null);
	useEffect(() => {
		let active = true;
		fetchActivityLogs().then((list) => {
			if (active) setLogs(list);
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const entityTypes = useMemo(() => {
		const set = new Set(logs.map((l) => l.entityType));
		return [...set].sort();
	}, [logs]);
	const filteredLogs = useMemo(() => {
		const q = searchTerm.trim().toLowerCase();
		return logs.filter((log) => {
			if (entityFilter !== "all" && log.entityType !== entityFilter) return false;
			if (!q) return true;
			return log.actorName.toLowerCase().includes(q) || log.action.toLowerCase().includes(q) || log.entityLabel.toLowerCase().includes(q) || log.entityType.toLowerCase().includes(q);
		});
	}, [
		logs,
		searchTerm,
		entityFilter
	]);
	const handleDelete = async (logId) => {
		const res = await confirmAction({
			title: "Delete activity log?",
			text: "Remove this audit log entry permanently?",
			confirmButtonText: "Delete"
		});
		if (!res.isConfirmed) return;
		setBusyId(logId);
		setFeedback(null);
		try {
			await deleteActivityLog(logId);
			setLogs((prev) => prev.filter((l) => l.id !== logId));
			setFeedback({
				type: "ok",
				text: "Activity log entry removed."
			});
		} catch {
			setFeedback({
				type: "err",
				text: "Could not delete activity log."
			});
		} finally {
			setBusyId(null);
		}
	};
	const handleExport = () => {
		downloadCsv("ictacademyyy-activity-logs.csv", [
			"Timestamp",
			"Actor",
			"Action",
			"Entity Type",
			"Target Label"
		], filteredLogs.map((l) => [
			l.createdAt ? new Date(l.createdAt).toISOString() : "",
			l.actorName,
			l.action,
			l.entityType,
			l.entityLabel
		]));
	};
	return <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
            Activity Logs
          </h1>
          <p className="mt-1 text-sm text-[var(--mu)]">
            Append-only audit trail of administrative changes across courses, users, certificates, and settings.
          </p>
        </div>

        <button type="button" disabled={filteredLogs.length === 0} onClick={handleExport} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-3.5 py-2 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)] disabled:opacity-50">
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      {feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
          {feedback.text}
        </div>}

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-3.5">
        <FormInput
          type="search"
          icon={Search}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search actor, action, or target…"
          containerClassName="flex-1 min-w-[220px]"
          className="h-9 rounded-lg text-xs"
        />

        <SelectField
          value={entityFilter}
          onChange={setEntityFilter}
          searchable
          searchPlaceholder="Search entity..."
          aria-label="Filter logs by entity type"
          className="min-w-[160px]"
          buttonClassName="py-2 text-xs font-semibold capitalize"
          options={[
            { value: "all", label: "All Entities" },
            ...entityTypes.map((type) => ({ value: type, label: type })),
          ]}
        />

        <span className="text-xs font-semibold text-[var(--mu)] tabular-nums">
          {filteredLogs.length} events
        </span>
      </div>

      {loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
          Loading audit logs…
        </div> : filteredLogs.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
          <History className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[var(--tx)]">No activity logs found</p>
          <p className="text-xs text-[var(--mu)] mt-1">
            Administrative actions will appear here automatically as you manage the platform.
          </p>
        </div> : <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
                <th className="px-5 py-3.5">Time</th>
                <th className="px-4 py-3.5">Actor</th>
                <th className="px-4 py-3.5">Action</th>
                <th className="px-4 py-3.5">Entity</th>
                <th className="px-4 py-3.5">Target</th>
                <th className="px-5 py-3.5 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bd)]">
              {filteredLogs.map((log) => <tr key={log.id} className="hover:bg-[var(--bg)]/50">
                  <td className="px-5 py-3 text-[11px] text-[var(--mu)] tabular-nums whitespace-nowrap">
                    {log.createdAt ? new Date(log.createdAt).toLocaleString() : "Just now"}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-[var(--tx)]">
                    {log.actorName}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--tx)]">{log.action}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-md border border-[var(--bd)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--mu)]">
                      {log.entityType}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--mu)] max-w-[260px] truncate">
                    {log.entityLabel}
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button type="button" disabled={busyId === log.id} onClick={() => handleDelete(log.id)} aria-label="Delete log entry" className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--pr)]">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>}
    </div>;
}
