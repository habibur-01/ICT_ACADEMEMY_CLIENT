import { useEffect, useMemo, useState } from "react";
import { Calendar, CheckCircle2, Loader2, Radio } from "lucide-react";
import { api } from "../../api/client";
import { SelectField } from "../../components/ui";

export function StudentAttendancePage() {
  const [courses, setCourses] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/api/student/attendance")
      .then((res) => {
        if (!active) return;
        const payload = res.data?.data ?? res.data ?? {};
        const liveList = Array.isArray(payload.courses) ? payload.courses : [];
        setCourses(liveList);
        setRecords(Array.isArray(payload.records) ? payload.records : []);
        if (liveList.length === 1) {
          setSelectedCourseId(String(liveList[0].course_id));
        }
      })
      .catch(() => {
        if (active) setError("Could not load attendance records right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visibleRecords = useMemo(
    () =>
      selectedCourseId === "all"
        ? records
        : records.filter((r) => String(r.course_id) === String(selectedCourseId)),
    [records, selectedCourseId],
  );

  const summary = useMemo(() => {
    const source =
      selectedCourseId === "all"
        ? courses
        : courses.filter((c) => String(c.course_id) === String(selectedCourseId));
    const totals = source.reduce(
      (acc, c) => ({
        total: acc.total + Number(c.total || 0),
        present: acc.present + Number(c.present || 0),
        late: acc.late + Number(c.late || 0),
        absent: acc.absent + Number(c.absent || 0),
      }),
      { total: 0, present: 0, late: 0, absent: 0 },
    );
    const attended = totals.present + totals.late;
    const percent =
      totals.total > 0 ? Math.round((attended / totals.total) * 100) : 0;
    return { ...totals, percent };
  }, [courses, selectedCourseId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-[var(--mu)]">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[var(--pr)]" />
        Loading attendance…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
            Live Class Attendance
          </h1>
          <p className="mt-1 text-sm text-[var(--mu)]">
            Select a live course to review your class attendance summary and session history.
          </p>
        </div>

        {courses.length > 0 && (
          <SelectField
            label="Select Live Course"
            labelClassName="text-xs font-semibold text-[var(--mu)]"
            searchable
            searchPlaceholder="Search live course..."
            value={selectedCourseId}
            onChange={setSelectedCourseId}
            className="min-w-[260px]"
            options={[
              ...(courses.length > 1
                ? [{ value: "all", label: "All Live Courses" }]
                : []),
              ...courses.map((c) => ({
                value: String(c.course_id),
                label: `${c.title} (${(c.level || "ICT").toUpperCase()})`,
              })),
            ]}
          />
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {courses.length === 0 ? (
        <div className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-12 text-center">
          <Radio className="mx-auto mb-2 h-8 w-8 text-[var(--mu)]" />
          <p className="text-sm font-semibold text-[var(--tx)]">
            No live courses enrolled yet
          </p>
          <p className="mt-1 text-xs text-[var(--mu)]">
            Attendance tracking is available for live and mixed courses.
          </p>
        </div>
      ) : (
        <>
          {/* Summary KPI Strip */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <div className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-4">
              <p className="text-xs font-medium text-[var(--mu)]">Attendance Rate</p>
              <p className="mt-1.5 text-2xl font-extrabold text-[var(--tx)] tabular-nums">
                {summary.percent}%
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-4">
              <p className="text-xs font-medium text-[var(--mu)]">Total Classes</p>
              <p className="mt-1.5 text-2xl font-extrabold text-[var(--tx)] tabular-nums">
                {summary.total}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-4">
              <p className="text-xs font-medium text-emerald-600">Present</p>
              <p className="mt-1.5 text-2xl font-extrabold text-emerald-600 tabular-nums">
                {summary.present}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-4">
              <p className="text-xs font-medium text-amber-600">Late</p>
              <p className="mt-1.5 text-2xl font-extrabold text-amber-600 tabular-nums">
                {summary.late}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-4">
              <p className="text-xs font-medium text-rose-600">Absent</p>
              <p className="mt-1.5 text-2xl font-extrabold text-rose-600 tabular-nums">
                {summary.absent}
              </p>
            </div>
          </div>

          {/* Session Table */}
          <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
                  <th className="px-5 py-3.5">Session</th>
                  <th className="px-4 py-3.5">Course / Batch</th>
                  <th className="px-4 py-3.5">Date & Time</th>
                  <th className="px-5 py-3.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--bd)]">
                {visibleRecords.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-10 text-center text-sm text-[var(--mu)]"
                    >
                      No live class sessions recorded yet.
                    </td>
                  </tr>
                ) : (
                  visibleRecords.map((rec) => (
                    <tr key={rec.live_class_id}>
                      <td className="px-5 py-3.5 font-semibold text-[var(--tx)]">
                        {rec.title}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[var(--mu)]">
                        {rec.course_title}
                        {rec.batch_name ? ` · ${rec.batch_name}` : ""}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[var(--mu)] tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          {new Date(rec.starts_at).toLocaleString()}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                            rec.attendance_status === "present"
                              ? "bg-emerald-50 text-emerald-700"
                              : rec.attendance_status === "late"
                                ? "bg-amber-50 text-amber-700"
                                : rec.attendance_status === "absent"
                                  ? "bg-rose-50 text-rose-700"
                                  : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {rec.attendance_status === "present" && (
                            <CheckCircle2 className="h-3 w-3" />
                          )}
                          {rec.attendance_status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
