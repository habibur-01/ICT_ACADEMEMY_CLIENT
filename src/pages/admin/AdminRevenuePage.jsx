import { useEffect, useMemo, useState } from "react";
import { Download, Loader2, TrendingUp } from "lucide-react";
import { fetchAllEnrollments, fetchAllUsers } from "../../services/lmsService";
import { downloadCsv } from "../../lib/csv";
const TRACKS = [
  "SSC",
  "HSC",
  "Admission"
];
export function AdminRevenuePage({ embedded = false }) {
  const [enrollments, setEnrollments] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [trackFilter, setTrackFilter] = useState("all");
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
  const filtered = useMemo(() => enrollments.filter((e) => trackFilter === "all" || e.track === trackFilter), [enrollments, trackFilter]);
  const metrics = useMemo(() => {
    const paid = filtered.filter((e) => e.paymentStatus === "paid");
    const pending = filtered.filter((e) => e.paymentStatus === "pending");
    const refunded = filtered.filter((e) => e.paymentStatus === "refunded");
    const grossRevenue = filtered.reduce((sum, e) => sum + e.amountPaid, 0);
    const paidRevenue = paid.reduce((sum, e) => sum + e.amountPaid, 0);
    const pendingRevenue = pending.reduce((sum, e) => sum + e.amountPaid, 0);
    const refundedAmount = refunded.reduce((sum, e) => sum + e.amountPaid, 0);
    const avgOrderValue = paid.length > 0 ? Math.round(paidRevenue / paid.length) : 0;
    const studentCount = users.filter((u) => u.role === "student").length;
    const conversionRate = filtered.length > 0 ? Math.round(paid.length / filtered.length * 100) : 0;
    return {
      grossRevenue,
      paidRevenue,
      pendingRevenue,
      refundedAmount,
      avgOrderValue,
      conversionRate,
      paidCount: paid.length,
      pendingCount: pending.length,
      refundedCount: refunded.length,
      studentCount
    };
  }, [filtered, users]);
  const trackBreakdown = useMemo(() => {
    const data = TRACKS.map((track) => {
      const list = enrollments.filter((e) => e.track === track);
      const revenue = list.filter((e) => e.paymentStatus === "paid").reduce((sum, e) => sum + e.amountPaid, 0);
      const pending = list.filter((e) => e.paymentStatus === "pending").reduce((sum, e) => sum + e.amountPaid, 0);
      return {
        track,
        count: list.length,
        revenue,
        pending
      };
    });
    const maxRevenue = Math.max(1, ...data.map((d) => d.revenue));
    return data.map((d) => ({
      ...d,
      pct: Math.round(d.revenue / maxRevenue * 100)
    }));
  }, [enrollments]);
  const courseRanking = useMemo(() => {
    const map = new Map();
    for (const enr of filtered) {
      const prev = map.get(enr.courseId) ?? {
        courseId: enr.courseId,
        title: enr.courseTitle,
        track: enr.track,
        paidCount: 0,
        pendingCount: 0,
        revenue: 0
      };
      if (enr.paymentStatus === "paid") {
        prev.paidCount += 1;
        prev.revenue += enr.amountPaid;
      } else if (enr.paymentStatus === "pending") {
        prev.pendingCount += 1;
      }
      map.set(enr.courseId, prev);
    }
    return [...map.values()].sort((a, b) => b.revenue - a.revenue);
  }, [filtered]);
  const handleExport = () => {
    downloadCsv("ictacademyyy-revenue-analytics.csv", [
      "Course",
      "Track",
      "Paid Enrollments",
      "Pending Enrollments",
      "Confirmed Revenue (BDT)"
    ], courseRanking.map((c) => [
      c.title,
      c.track,
      c.paidCount,
      c.pendingCount,
      c.revenue
    ]));
  };
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      {!embedded ? <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
          Revenue Analytics
        </h1>
        <p className="mt-1 text-sm text-[var(--mu)]">
          Confirmed revenue, pending invoices, refund tracking, and course-level earnings ranking.
        </p>
      </div> : <div />}

      <div className="flex flex-wrap items-center gap-2">
        <select value={trackFilter} onChange={(e) => setTrackFilter(e.target.value)} aria-label="Filter revenue by track" className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-3 py-2 text-xs font-semibold text-[var(--tx)]">
          <option value="all">All Tracks</option>
          <option value="SSC">SSC ICT</option>
          <option value="HSC">HSC ICT</option>
          <option value="Admission">Admission ICT</option>
        </select>

        <button type="button" disabled={courseRanking.length === 0} onClick={handleExport} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-3.5 py-2 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)] disabled:opacity-50">
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>
    </div>

    {loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
      <Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
      Computing revenue analytics…
    </div> : <>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
          <p className="text-xs text-[var(--mu)]">Confirmed Paid Revenue</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[var(--ok)] tabular-nums">
            ৳{metrics.paidRevenue.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-[var(--mu)] tabular-nums">
            {metrics.paidCount} paid enrollments
          </p>
        </div>

        <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
          <p className="text-xs text-[var(--mu)]">Gross Order Value</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[var(--tx)] tabular-nums">
            ৳{metrics.grossRevenue.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-[var(--mu)] tabular-nums">
            {filtered.length} total orders
          </p>
        </div>

        <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
          <p className="text-xs text-[var(--mu)]">Pending Verification</p>
          <p className="mt-1.5 text-2xl font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
            ৳{metrics.pendingRevenue.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-[var(--mu)] tabular-nums">
            {metrics.pendingCount} pending invoices
          </p>
        </div>

        <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
          <p className="text-xs text-[var(--mu)]">Refunded Amount</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[var(--pr)] tabular-nums">
            ৳{metrics.refundedAmount.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-[var(--mu)] tabular-nums">
            {metrics.refundedCount} refunded
          </p>
        </div>

        <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
          <p className="text-xs text-[var(--mu)]">Average Order Value</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[var(--ac)] tabular-nums">
            ৳{metrics.avgOrderValue.toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-[var(--mu)]">Per paid enrollment</p>
        </div>

        <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
          <p className="text-xs text-[var(--mu)]">Payment Confirmation Rate</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[var(--tx)] tabular-nums">
            {metrics.conversionRate}%
          </p>
          <p className="mt-1 text-[11px] text-[var(--mu)] tabular-nums">
            {metrics.studentCount} total registered students
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <section className="lg:col-span-2 rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 space-y-5">
          <div>
            <h2 className="text-base font-bold text-[var(--tx)]">Revenue by Track</h2>
            <p className="text-xs text-[var(--mu)] mt-0.5">Confirmed paid totals per track.</p>
          </div>
          <div className="space-y-4">
            {trackBreakdown.map((item) => <div key={item.track} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[var(--tx)]">{item.track} ICT</span>
                <span className="text-[var(--mu)] tabular-nums">
                  ৳{item.revenue.toLocaleString()} ({item.count})
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-[var(--bg)] overflow-hidden">
                <div className="h-full rounded-full bg-[var(--ok)] transition-all" style={{ width: `${item.revenue === 0 ? 0 : Math.max(6, item.pct)}%` }} />
              </div>
              {item.pending > 0 && <p className="text-[11px] text-[var(--mu)] tabular-nums">
                ৳{item.pending.toLocaleString()} awaiting approval
              </p>}
            </div>)}
          </div>
        </section>

        <section className="lg:col-span-3 rounded-2xl border border-[var(--bd)] bg-[var(--cd)] overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--bd)]">
            <div>
              <h2 className="text-base font-bold text-[var(--tx)]">Course Revenue Ranking</h2>
              <p className="text-xs text-[var(--mu)] mt-0.5">
                Top performing courses by verified earnings.
              </p>
            </div>
            <TrendingUp className="h-4 w-4 text-[var(--ok)]" />
          </div>

          {courseRanking.length === 0 ? <div className="p-10 text-center text-sm text-[var(--mu)]">
            No enrollments recorded for this track yet.
          </div> : <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
                  <th className="px-5 py-3">Course</th>
                  <th className="px-4 py-3">Track</th>
                  <th className="px-4 py-3 text-right">Paid</th>
                  <th className="px-4 py-3 text-right">Pending</th>
                  <th className="px-5 py-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--bd)]">
                {courseRanking.map((course) => <tr key={course.courseId} className="hover:bg-[var(--bg)]/50">
                  <td className="px-5 py-3 font-semibold text-[var(--tx)]">{course.title}</td>
                  <td className="px-4 py-3 text-xs text-[var(--mu)]">{course.track}</td>
                  <td className="px-4 py-3 text-right text-xs font-semibold text-[var(--ok)] tabular-nums">
                    {course.paidCount}
                  </td>
                  <td className="px-4 py-3 text-right text-xs text-[var(--mu)] tabular-nums">
                    {course.pendingCount}
                  </td>
                  <td className="px-5 py-3 text-right font-bold text-[var(--tx)] tabular-nums">
                    ৳{course.revenue.toLocaleString()}
                  </td>
                </tr>)}
              </tbody>
            </table>
          </div>}
        </section>
      </div>
    </>}
  </div>;
}
