import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, CreditCard, Download, Loader2, Search, Wallet, XCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { fetchAllEnrollments, fetchAllUsers, updateEnrollmentPaymentStatus } from "../../services/lmsService";
import { logAdminActivity } from "../../services/adminExtendedService";
import { downloadCsv } from "../../lib/csv";
import { AdminPaymentGatewayPage } from "./AdminPaymentGatewayPage";
export function AdminPaymentsPage() {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState("transactions");
  const [enrollments, setEnrollments] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [feedback, setFeedback] = useState(null);
  useEffect(() => {
    let active = true;
    Promise.all([fetchAllEnrollments().catch(() => []), fetchAllUsers().catch(() => [])]).then(([enrList, userList]) => {
      if (!active) return;
      setEnrollments(enrList);
      setUsers(userList);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);
  const userMap = useMemo(() => new Map(users.map((u) => [u.uid, u])), [users]);
  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return enrollments.filter((enr) => {
      if (statusFilter !== "all" && enr.paymentStatus !== statusFilter) return false;
      if (!q) return true;
      const student = userMap.get(enr.studentId);
      return enr.courseTitle.toLowerCase().includes(q) || (enr.paymentRef ?? "").toLowerCase().includes(q) || (student?.displayName ?? "").toLowerCase().includes(q) || (student?.email ?? "").toLowerCase().includes(q);
    });
  }, [
    enrollments,
    statusFilter,
    searchTerm,
    userMap
  ]);
  const totals = useMemo(() => {
    const paid = enrollments.filter((e) => e.paymentStatus === "paid").reduce((sum, e) => sum + e.amountPaid, 0);
    const pending = enrollments.filter((e) => e.paymentStatus === "pending").reduce((sum, e) => sum + e.amountPaid, 0);
    const rejected = enrollments.filter((e) => e.paymentStatus === "rejected").reduce((sum, e) => sum + e.amountPaid, 0);
    return {
      paid,
      pending,
      rejected
    };
  }, [enrollments]);
  const handleStatusChange = async (enr, nextStatus) => {
    if (enr.paymentStatus === nextStatus) return;
    setBusyId(enr.id);
    setFeedback(null);
    try {
      await updateEnrollmentPaymentStatus(enr.id, nextStatus);
      setEnrollments((prev) => prev.map((item) => item.id === enr.id ? {
        ...item,
        paymentStatus: nextStatus
      } : item));
      setFeedback({
        type: "ok",
        text: nextStatus === "paid" ? "Payment approved. Course access is active." : "Payment rejected."
      });
      if (user && profile) {
        const student = userMap.get(enr.studentId);
        void logAdminActivity({
          actorId: user.uid,
          actorName: profile.displayName,
          action: nextStatus === "paid" ? "Approved payment" : "Rejected payment",
          entityType: "payment",
          entityLabel: `${student?.displayName ?? enr.studentId} — ${enr.courseTitle}`
        });
      }
    } catch {
      setFeedback({
        type: "err",
        text: "Could not update payment status."
      });
    } finally {
      setBusyId(null);
    }
  };
  const handleExport = () => {
    downloadCsv("ictacademyyy-transactions.csv", [
      "Student",
      "Email",
      "Course",
      "Track",
      "Amount (BDT)",
      "Payment Ref",
      "Status"
    ], filtered.map((enr) => {
      const student = userMap.get(enr.studentId);
      return [
        student?.displayName ?? enr.studentId,
        student?.email ?? "",
        enr.courseTitle,
        enr.track,
        enr.amountPaid,
        enr.paymentRef ?? "",
        enr.paymentStatus
      ];
    }));
  };
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
          Payments & Transactions
        </h1>
        <p className="mt-1 text-sm text-[var(--mu)]">
          Verify student payments, issue refunds, export invoices, and configure local payment gateways.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setActiveTab("transactions")} className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${activeTab === "transactions" ? "bg-[var(--ok)] text-white" : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"}`}>
          <Wallet className="h-3.5 w-3.5" />
          Transactions ({enrollments.length})
        </button>
        <button type="button" onClick={() => setActiveTab("gateways")} className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${activeTab === "gateways" ? "bg-[var(--ac)] text-white" : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"}`}>
          <CreditCard className="h-3.5 w-3.5" />
          Payment Gateways
        </button>
      </div>
    </div>

    {activeTab === "gateways" ? <AdminPaymentGatewayPage embedded /> : <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
          <p className="text-xs text-[var(--mu)]">Verified Paid</p>
          <p className="mt-1 text-2xl font-extrabold text-[var(--ok)] tabular-nums">
            ৳{totals.paid.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
          <p className="text-xs text-[var(--mu)]">Pending Verification</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
            ৳{totals.pending.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
          <p className="text-xs text-[var(--mu)]">Rejected</p>
          <p className="mt-1 text-2xl font-extrabold text-[var(--pr)] tabular-nums">
            ৳{totals.rejected.toLocaleString()}
          </p>
        </div>
      </div>

      {feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
        {feedback.text}
      </div>}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-3.5">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative min-w-[200px] flex-1 max-w-sm">
            <Search className="h-3.5 w-3.5 text-[var(--mu)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input type="search" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search student, course, or TrxID…" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] pl-9 pr-3 py-2 text-xs text-[var(--tx)] placeholder:text-[var(--mu)]" />
          </div>

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter transactions by status" className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--tx)]">
            <option value="all">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <button type="button" disabled={filtered.length === 0} onClick={handleExport} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)] disabled:opacity-50">
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      {loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
        <Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
        Loading transactions…
      </div> : filtered.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center text-sm text-[var(--mu)]">
        No transactions match this filter.
      </div> : <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
              <th className="px-5 py-3.5">Student</th>
              <th className="px-4 py-3.5">Course</th>
              <th className="px-4 py-3.5">TrxID / Ref</th>
              <th className="px-4 py-3.5 text-right">Amount</th>
              <th className="px-4 py-3.5 text-center">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--bd)]">
            {filtered.map((enr) => {
              const student = userMap.get(enr.studentId);
              return <tr key={enr.id} className="hover:bg-[var(--bg)]/50">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-[var(--tx)]">
                    {student?.displayName ?? "Student"}
                  </p>
                  <p className="text-[11px] text-[var(--mu)]">{student?.email ?? enr.studentId}</p>
                </td>
                <td className="px-4 py-3.5 text-xs text-[var(--tx)]">
                  {enr.courseTitle} ({enr.track})
                </td>
                <td className="px-4 py-3.5 font-mono text-xs text-[var(--mu)]">
                  {enr.paymentRef || "—"}
                </td>
                <td className="px-4 py-3.5 text-right font-bold text-[var(--tx)] tabular-nums">
                  ৳{enr.amountPaid.toLocaleString()}
                </td>
                <td className="px-4 py-3.5 text-center">
                  <span className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${enr.paymentStatus === "paid" ? "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]" : enr.paymentStatus === "pending" ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400" : "border-[var(--pr)]/30 bg-[var(--pr)]/10 text-[var(--pr)]"}`}>
                    {enr.paymentStatus}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    {enr.paymentStatus === "pending" && <button type="button" disabled={busyId === enr.id} onClick={() => handleStatusChange(enr, "paid")} className="inline-flex items-center gap-1 rounded-lg bg-[var(--ok)] hover:opacity-90 px-2.5 py-1 text-xs font-semibold text-white">
                      <CheckCircle2 className="h-3 w-3" />
                      Approve
                    </button>}
                    {enr.paymentStatus === "pending" && <button type="button" disabled={busyId === enr.id} onClick={() => handleStatusChange(enr, "rejected")} className="inline-flex items-center gap-1 rounded-lg border border-[var(--bd)] px-2.5 py-1 text-xs font-semibold text-[var(--pr)] hover:bg-[var(--pr)]/10">
                      <XCircle className="h-3 w-3" />
                      Reject
                    </button>}
                  </div>
                </td>
              </tr>;
            })}
          </tbody>
        </table>
      </div>}
    </div>}
  </div>;
}
