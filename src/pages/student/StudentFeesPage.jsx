import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  Loader2,
  Printer,
  Receipt,
  Tag,
  XCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../api/client";

export function StudentFeesPage() {
  const { user, profile, authReady } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    setLoading(true);
    api
      .get("/api/student/invoices")
      .then((res) => {
        if (!active) return;
        setData(res.data?.data ?? res.data ?? null);
      })
      .catch(() => {
        if (active) setError("Could not load fee invoices right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const student = data?.student || {};
  const summary = data?.summary || {};
  const invoices = Array.isArray(data?.invoices) ? data.invoices : [];
  const totalPaid = Number(summary.totalPaid || 0);
  const totalPending = Number(summary.totalPending || 0);
  const totalDiscount = Number(summary.totalDiscount || 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Fees & Invoices
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Track batch enrollment payments, coupon discounts, and print your official student fee summary.
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111834] px-4 py-2 text-xs font-semibold text-slate-800 dark:text-white hover:bg-slate-50 dark:hover:bg-[#182246] print:hidden"
        >
          <Printer className="h-4 w-4" />
          Print Summary
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Student
          </p>
          <p className="mt-1.5 text-base font-bold text-slate-900 dark:text-white truncate">
            {student.name || profile?.displayName || "Student"}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {student.email || profile?.email}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Confirmed Paid
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
            ৳{totalPaid.toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Pending Verification
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
            ৳{totalPending.toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Coupon Savings
          </p>
          <p className="mt-1.5 text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 tabular-nums">
            ৳{totalDiscount.toLocaleString()}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-[#EE3B2B]" />
          Loading invoices…
        </div>
      ) : invoices.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-10 text-center">
          <Receipt className="mx-auto h-9 w-9 text-slate-300 dark:text-slate-600 mb-2" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
            No enrollment invoices yet
          </p>
          <Link
            to="/courses"
            className="mt-4 inline-block rounded-lg bg-[#EE3B2B] px-4 py-2 text-xs font-semibold text-white"
          >
            Browse Batches
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834]">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#182246] text-xs font-semibold text-slate-600 dark:text-slate-300">
                <th className="px-5 py-3.5">Invoice</th>
                <th className="px-4 py-3.5">Courses</th>
                <th className="px-4 py-3.5">Method & TrxID</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5 text-right">Amount</th>
                <th className="px-5 py-3.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="px-5 py-3.5 font-mono text-xs font-bold text-slate-900 dark:text-white">
                    {inv.invoice_no}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {(inv.items || []).map((i) => i.title).join(", ") || "Course Enrollment"}
                    </p>
                    {inv.coupon_code && (
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                        <Tag className="h-3 w-3" />
                        Coupon {inv.coupon_code} (-৳{inv.discount_amount.toLocaleString()})
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                    <span className="uppercase font-semibold">{inv.method}</span>
                    <p className="font-mono text-[11px] text-slate-400">
                      {inv.trx || (inv.total === 0 ? "FREE-ACCESS" : "—")}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {inv.created_at
                      ? new Date(inv.created_at).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="px-4 py-3.5 text-right font-bold text-slate-900 dark:text-white tabular-nums">
                    {inv.total === 0 ? "Free" : `৳${inv.total.toLocaleString()}`}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                        inv.status === "approved"
                          ? "bg-emerald-50 text-emerald-700"
                          : inv.status === "rejected"
                            ? "bg-rose-50 text-rose-700"
                            : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {inv.status === "approved" ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : inv.status === "rejected" ? (
                        <XCircle className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
