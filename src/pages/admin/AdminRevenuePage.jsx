import { useEffect, useState } from "react";
import { Download, Loader2, TrendingUp } from "lucide-react";
import { api } from "../../api/client";
import { downloadCsv } from "../../lib/csv";
import { SelectField } from "../../components/ui";

export function AdminRevenuePage({ embedded = false }) {
  const [loading, setLoading] = useState(true);
  const [trackFilter, setTrackFilter] = useState("all");
  const [report, setReport] = useState({
    metrics: {
      grossRevenue: 0,
      paidRevenue: 0,
      pendingRevenue: 0,
      rejectedAmount: 0,
      avgOrderValue: 0,
      conversionRate: 0,
      paidCount: 0,
      pendingCount: 0,
      rejectedCount: 0,
      studentCount: 0,
    },
    trackBreakdown: [],
    courseRanking: [],
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = trackFilter !== "all" ? { track: trackFilter } : {};
    api
      .get("/api/admin/reports/overview", { params })
      .then((res) => {
        if (!active) return;
        const payload = res.data?.data ?? res.data;
        if (payload) {
          setReport({
            metrics: payload.metrics || report.metrics,
            trackBreakdown: Array.isArray(payload.trackBreakdown)
              ? payload.trackBreakdown
              : [],
            courseRanking: Array.isArray(payload.courseRanking)
              ? payload.courseRanking
              : [],
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [trackFilter]);

  const { metrics, trackBreakdown, courseRanking } = report;

  const handleExport = () => {
    downloadCsv(
      "ictacademy-revenue-report.csv",
      ["Course", "Track", "Active Enrollments", "Pending Enrollments", "Confirmed Revenue (BDT)"],
      courseRanking.map((c) => [
        c.title,
        c.track,
        c.paidCount,
        c.pendingCount,
        c.revenue,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        {!embedded ? (
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
              Revenue & Finance
            </h1>
            <p className="mt-1 text-sm text-[var(--mu)]">
              Confirmed revenue, pending invoices, rejected amounts, and
              course-level earnings ranking.
            </p>
          </div>
        ) : (
          <div />
        )}

        <div className="flex flex-wrap items-center gap-2">
          <SelectField
            value={trackFilter}
            onChange={setTrackFilter}
            aria-label="Filter revenue by track"
            className="min-w-[155px]"
            buttonClassName="py-2 text-xs font-semibold"
            options={[
              { value: "all", label: "All Tracks" },
              { value: "ssc", label: "SSC ICT" },
              { value: "hsc", label: "HSC ICT" },
              { value: "adm", label: "Admission ICT" },
            ]}
          />

          <button
            type="button"
            disabled={courseRanking.length === 0}
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-3.5 py-2 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
          Computing financial metrics…
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
              <p className="text-xs text-[var(--mu)]">Confirmed Revenue</p>
              <p className="mt-1 text-2xl font-extrabold text-[var(--ok)] tabular-nums">
                ৳{metrics.paidRevenue.toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] text-[var(--mu)]">
                {metrics.paidCount} approved payments
              </p>
            </div>

            <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
              <p className="text-xs text-[var(--mu)]">Pending Invoices</p>
              <p className="mt-1 text-2xl font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
                ৳{metrics.pendingRevenue.toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] text-[var(--mu)]">
                {metrics.pendingCount} awaiting approval
              </p>
            </div>

            <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
              <p className="text-xs text-[var(--mu)]">Avg Order Value</p>
              <p className="mt-1 text-2xl font-extrabold text-[var(--tx)] tabular-nums">
                ৳{metrics.avgOrderValue.toLocaleString()}
              </p>
              <p className="mt-1 text-[11px] text-[var(--mu)]">
                {metrics.conversionRate}% approval rate
              </p>
            </div>

            <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
              <p className="text-xs text-[var(--mu)]">Registered Students</p>
              <p className="mt-1 text-2xl font-extrabold text-[var(--ac)] tabular-nums">
                {metrics.studentCount}
              </p>
              <p className="mt-1 text-[11px] text-[var(--mu)]">
                Rejected: ৳{metrics.rejectedAmount.toLocaleString()}
              </p>
            </div>
          </div>

          <section className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 space-y-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-[var(--tx)]">
              <TrendingUp className="h-4 w-4 text-[var(--ok)]" />
              Revenue by Track
            </h2>

            <div className="space-y-3">
              {trackBreakdown.map((row) => (
                <div key={row.track} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[var(--tx)]">
                      {row.track} ICT ({row.count} enrollments)
                    </span>
                    <span className="text-[var(--ok)] tabular-nums">
                      ৳{row.revenue.toLocaleString()}
                      {row.pending > 0 && (
                        <span className="ml-1.5 text-[var(--mu)]">
                          (+৳{row.pending.toLocaleString()} pending)
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[var(--bg)]">
                    <div
                      className="h-full rounded-full bg-[var(--ok)] transition-all"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
            <div className="border-b border-[var(--bd)] px-5 py-4">
              <h2 className="text-base font-bold text-[var(--tx)]">
                Course Revenue Ranking
              </h2>
            </div>

            {courseRanking.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-[var(--mu)]">
                No courses found for this filter.
              </p>
            ) : (
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
                    <th className="px-5 py-3">Course</th>
                    <th className="px-4 py-3">Track</th>
                    <th className="px-4 py-3 text-right">Active</th>
                    <th className="px-4 py-3 text-right">Pending</th>
                    <th className="px-5 py-3 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--bd)]">
                  {courseRanking.map((c) => (
                    <tr key={c.courseId} className="hover:bg-[var(--bg)]/50">
                      <td className="px-5 py-3 font-semibold text-[var(--tx)]">
                        {c.title}
                      </td>
                      <td className="px-4 py-3 text-xs text-[var(--mu)]">
                        {c.track}
                      </td>
                      <td className="px-4 py-3 text-right text-xs font-semibold text-[var(--ok)] tabular-nums">
                        {c.paidCount}
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-amber-600 dark:text-amber-400 tabular-nums">
                        {c.pendingCount}
                      </td>
                      <td className="px-5 py-3 text-right font-bold text-[var(--tx)] tabular-nums">
                        ৳{c.revenue.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}
    </div>
  );
}
