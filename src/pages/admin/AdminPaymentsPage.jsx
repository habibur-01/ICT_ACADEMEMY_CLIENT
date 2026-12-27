import { useEffect, useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Download,
  Loader2,
  Pencil,
  Search,
  Wallet,
  X,
  XCircle,
} from "lucide-react";
import { api } from "../../api/client";
import { downloadCsv } from "../../lib/csv";
import { AdminPaymentGatewayPage } from "./AdminPaymentGatewayPage";
import { FormInput, SelectField } from "../../components/ui";
import { errorToast, successToast } from "../../utils/alert";

export function AdminPaymentsPage() {
  const [activeTab, setActiveTab] = useState("transactions");
  const [payments, setPayments] = useState([]);
  const [totals, setTotals] = useState({ approved: 0, pending: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [editingPayment, setEditingPayment] = useState(null);
  const [editStatus, setEditStatus] = useState("pending");

  const fetchPayments = async (search, status) => {
    setLoading(true);
    try {
      const params = {};
      if (search && search.trim()) params.search = search.trim();
      if (status && status !== "all") params.status = status;

      const { data } = await api.get("/api/admin/payments", { params });
      const payload = data?.data ?? data;
      const list = Array.isArray(payload?.payments)
        ? payload.payments
        : Array.isArray(payload)
          ? payload
          : [];
      setPayments(list);
      if (payload?.totals) {
        setTotals({
          approved: Number(payload.totals.approved || 0),
          pending: Number(payload.totals.pending || 0),
          rejected: Number(payload.totals.rejected || 0),
        });
      }
    } catch (err) {
      errorToast(
        err?.response?.data?.message || "Failed to load transactions."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab !== "transactions") return;
    const timer = setTimeout(() => {
      fetchPayments(searchTerm, statusFilter);
    }, 250);
    return () => clearTimeout(timer);
  }, [activeTab, searchTerm, statusFilter]);

  const handleStatusChange = async (payment, nextStatus) => {
    if (payment.status === nextStatus) {
      setEditingPayment(null);
      return;
    }
    setBusyId(payment.id);
    try {
      await api.patch(`/api/admin/payments/${payment.id}`, {
        status: nextStatus,
      });
      successToast(`Payment status updated to ${nextStatus}`);
      setEditingPayment(null);
      await fetchPayments(searchTerm, statusFilter);
    } catch (err) {
      errorToast(
        err?.response?.data?.message || "Could not update payment status."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleExport = () => {
    downloadCsv(
      "ictacademy-transactions.csv",
      ["ID", "Student", "Email", "Courses", "Method", "TrxID", "Amount (BDT)", "Status"],
      payments.map((p) => [
        p.id,
        p.student?.name ?? `User #${p.user_id}`,
        p.student?.email ?? "",
        Array.isArray(p.items) ? p.items.map((i) => i.title).join("; ") : "",
        p.method,
        p.trx ?? "",
        p.total,
        p.status,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
            Payments & Transactions
          </h1>
          <p className="mt-1 text-sm text-[var(--mu)]">
            Verify student payments, update transaction status, export invoices,
            and configure local payment gateways.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("transactions")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === "transactions"
                ? "bg-[var(--ok)] text-white"
                : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"
            }`}
          >
            <Wallet className="h-3.5 w-3.5" />
            Transactions ({payments.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("gateways")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === "gateways"
                ? "bg-[var(--ac)] text-white"
                : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"
            }`}
          >
            <CreditCard className="h-3.5 w-3.5" />
            Payment Gateways
          </button>
        </div>
      </div>

      {activeTab === "gateways" ? (
        <AdminPaymentGatewayPage embedded />
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
              <p className="text-xs text-[var(--mu)]">Approved / Paid</p>
              <p className="mt-1 text-2xl font-extrabold text-[var(--ok)] tabular-nums">
                ৳{totals.approved.toLocaleString()}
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

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-3.5">
            <div className="flex flex-1 flex-wrap items-center gap-3">
              <FormInput
                type="search"
                icon={Search}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search student, course, method, or TrxID…"
                containerClassName="min-w-[200px] flex-1 max-w-sm"
                className="h-9 rounded-lg text-xs"
              />

              <SelectField
                value={statusFilter}
                onChange={setStatusFilter}
                aria-label="Filter transactions by status"
                className="min-w-[145px]"
                buttonClassName="py-2 text-xs font-semibold"
                options={[
                  { value: "all", label: "All Statuses" },
                  { value: "approved", label: "Approved" },
                  { value: "pending", label: "Pending" },
                  { value: "rejected", label: "Rejected" },
                ]}
              />
            </div>

            <button
              type="button"
              disabled={payments.length === 0}
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)] disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
              <Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
              Loading transactions…
            </div>
          ) : payments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center text-sm text-[var(--mu)]">
              No transactions match this filter.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
                    <th className="px-5 py-3.5">Student</th>
                    <th className="px-4 py-3.5">Courses</th>
                    <th className="px-4 py-3.5">Method / TrxID</th>
                    <th className="px-4 py-3.5 text-right">Amount</th>
                    <th className="px-4 py-3.5 text-center">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--bd)]">
                  {payments.map((p) => {
                    const courseList = Array.isArray(p.items)
                      ? p.items.map((it) => it.title).join(", ")
                      : "—";

                    return (
                      <tr key={p.id} className="hover:bg-[var(--bg)]/50">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[var(--tx)]">
                            {p.student?.name ?? `Student #${p.user_id}`}
                          </p>
                          <p className="text-[11px] text-[var(--mu)]">
                            {p.student?.email ?? "—"}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[var(--tx)] max-w-[240px]">
                          {courseList}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-[var(--mu)]">
                          <span className="font-semibold uppercase text-[var(--tx)]">
                            {p.method}
                          </span>
                          <p className="font-mono">{p.trx || "—"}</p>
                        </td>
                        <td className="px-4 py-3.5 text-right font-bold text-[var(--tx)] tabular-nums">
                          ৳{Number(p.total || 0).toLocaleString()}
                        </td>
                        <td className="px-4 py-3.5 text-center">
                          <span
                            className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${
                              p.status === "approved"
                                ? "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]"
                                : p.status === "pending"
                                  ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                                  : "border-[var(--pr)]/30 bg-[var(--pr)]/10 text-[var(--pr)]"
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {p.status === "pending" && (
                              <>
                                <button
                                  type="button"
                                  disabled={busyId === p.id}
                                  onClick={() =>
                                    handleStatusChange(p, "approved")
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--ok)] px-2.5 py-1 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
                                >
                                  <CheckCircle2 className="h-3 w-3" />
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === p.id}
                                  onClick={() =>
                                    handleStatusChange(p, "rejected")
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--bd)] px-2.5 py-1 text-xs font-semibold text-[var(--pr)] hover:bg-[var(--pr)]/10 disabled:opacity-50"
                                >
                                  <XCircle className="h-3 w-3" />
                                  Reject
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              disabled={busyId === p.id}
                              onClick={() => {
                                setEditingPayment(p);
                                setEditStatus(p.status);
                              }}
                              title="Edit Status"
                              className="inline-flex items-center gap-1 rounded-lg border border-[var(--bd)] px-2.5 py-1 text-xs font-semibold text-[var(--tx)] hover:bg-[var(--bg)] disabled:opacity-50"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Edit Payment Status Modal */}
      {editingPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setEditingPayment(null)}
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--bd)] pb-3">
              <div>
                <h3 className="text-base font-bold text-[var(--tx)]">
                  Edit Payment Status
                </h3>
                <p className="text-xs text-[var(--mu)]">
                  {editingPayment.student?.name || `Payment #${editingPayment.id}`} ·{" "}
                  ৳{Number(editingPayment.total || 0).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingPayment(null)}
                className="rounded-lg p-1 text-[var(--mu)] hover:text-[var(--tx)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <SelectField
              label="Status"
              value={editStatus}
              onChange={setEditStatus}
              options={[
                { value: "pending", label: "Pending" },
                { value: "approved", label: "Approved" },
                { value: "rejected", label: "Rejected" },
              ]}
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingPayment(null)}
                className="rounded-lg border border-[var(--bd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyId === editingPayment.id}
                onClick={() => handleStatusChange(editingPayment, editStatus)}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {busyId === editingPayment.id ? "Updating..." : "Save Status"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
