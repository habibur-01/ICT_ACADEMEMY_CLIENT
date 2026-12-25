import { useEffect, useState } from "react";
import { Calendar, CheckCircle2, Loader2 } from "lucide-react";
import { api } from "../../api/client";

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
        setCourses(Array.isArray(payload.courses) ? payload.courses : []);
        setRecords(Array.isArray(payload.records) ? payload.records : []);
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

  const visibleRecords =
    selectedCourseId === "all"
      ? records
      : records.filter((r) => String(r.course_id) === String(selectedCourseId));

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-[var(--mu)]">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[var(--pr)]" />
        Loading course-wise attendance…
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
          Course-Wise Attendance
        </h1>
        <p className="mt-1 text-sm text-[var(--mu)]">
          Attendance is recorded automatically when you join a live class or when marked by your instructor.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {courses.length === 0 ? (
        <div className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-10 text-center text-sm text-[var(--mu)]">
          Enroll in a live course to track your class attendance.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.map((c) => {
              const active = String(selectedCourseId) === String(c.course_id);
              return (
                <button
                  key={c.course_id}
                  onClick={() =>
                    setSelectedCourseId(active ? "all" : String(c.course_id))
                  }
                  className={`text-left rounded-2xl border p-5 transition-colors ${
                    active
                      ? "border-[#EE3B2B] bg-[#EE3B2B]/5"
                      : "border-[var(--bd)] bg-[var(--cd)] hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#EE3B2B]">
                      {(c.level || "ICT").toUpperCase()}
                    </span>
                    <span className="text-lg font-extrabold text-[var(--tx)] tabular-nums">
                      {c.percent}%
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-[var(--tx)] line-clamp-1">
                    {c.title}
                  </p>
                  <p className="mt-2 text-xs text-[var(--mu)] tabular-nums">
                    Present: {c.present} · Late: {c.late} · Absent: {c.absent} ({c.total} classes)
                  </p>
                </button>
              );
            })}
          </div>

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
                    <td colSpan={4} className="px-5 py-10 text-center text-sm text-[var(--mu)]">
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
