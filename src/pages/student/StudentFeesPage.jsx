import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Printer, Receipt } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { fetchMyEnrollments } from "../../services/lmsService";
export function StudentFeesPage() {
  const { user, profile, authReady } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    fetchMyEnrollments(user.uid).then((list) => {
      if (active) setEnrollments(list);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [authReady, user]);
  const totalPaid = enrollments.filter((e) => e.paymentStatus === "paid").reduce((sum, e) => sum + e.amountPaid, 0);
  const totalPending = enrollments.filter((e) => e.paymentStatus === "pending").reduce((sum, e) => sum + e.amountPaid, 0);
  return <div className="space-y-8">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Fees & Invoices
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Track batch enrollment payments and print your official student fee summary.
        </p>
      </div>
      <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111834] px-4 py-2 text-xs font-semibold text-slate-800 dark:text-white hover:bg-slate-50 dark:hover:bg-[#182246] print:hidden">
        <Printer className="h-4 w-4" />
        Print Summary
      </button>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Student</p>
        <p className="mt-1.5 text-base font-bold text-slate-900 dark:text-white truncate">
          {profile?.displayName}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{profile?.email}</p>
      </div>
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Confirmed Paid</p>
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
    </div>

    {loading ? <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
      <Loader2 className="h-4 w-4 animate-spin text-[#EE3B2B]" />
      Loading invoices…
    </div> : enrollments.length === 0 ? <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-10 text-center">
      <Receipt className="mx-auto h-9 w-9 text-slate-300 dark:text-slate-600 mb-2" />
      <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
        No enrollment invoices yet
      </p>
      <Link to="/courses" className="mt-4 inline-block rounded-lg bg-[#EE3B2B] px-4 py-2 text-xs font-semibold text-white">
        Browse Batches
      </Link>
    </div> : <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834]">
      <table className="w-full min-w-[620px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#182246] text-xs font-semibold text-slate-600 dark:text-slate-300">
            <th className="px-5 py-3.5">Course</th>
            <th className="px-4 py-3.5">Track</th>
            <th className="px-4 py-3.5">Payment Ref</th>
            <th className="px-4 py-3.5 text-right">Amount</th>
            <th className="px-5 py-3.5 text-right">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {enrollments.map((enr) => <tr key={enr.id}>
            <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
              {enr.courseTitle}
            </td>
            <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{enr.track}</td>
            <td className="px-4 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400">
              {enr.paymentRef || (enr.amountPaid === 0 ? "FREE-ACCESS" : "Not provided")}
            </td>
            <td className="px-4 py-3.5 text-right font-bold text-slate-900 dark:text-white tabular-nums">
              {enr.amountPaid === 0 ? "Free" : `৳${enr.amountPaid.toLocaleString()}`}
            </td>
            <td className="px-5 py-3.5 text-right">
              <span className={`text-xs font-semibold capitalize ${enr.paymentStatus === "paid" ? "text-emerald-600 dark:text-emerald-400" : enr.paymentStatus === "refunded" ? "text-slate-400" : "text-amber-600 dark:text-amber-400"}`}>
                {enr.paymentStatus}
              </span>
            </td>
          </tr>)}
        </tbody>
      </table>
    </div>}
  </div>;
}
