import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { fetchAllAttendance, markAttendanceRecord } from "../../services/lmsService";
export function TeacherAttendancePage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  useEffect(() => {
    let active = true;
    fetchAllAttendance().then((list) => {
      if (active) setRecords(list);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);
  const handleUpdate = async (rec, status) => {
    setUpdatingId(rec.id);
    try {
      await markAttendanceRecord({
        studentId: rec.studentId,
        studentName: rec.studentName,
        courseId: rec.courseId,
        courseTitle: rec.courseTitle,
        sessionId: rec.sessionId,
        sessionTitle: rec.sessionTitle,
        sessionDate: rec.sessionDate,
        status,
        markedBy: "teacher"
      });
      setRecords((prev) => prev.map((r) => r.id === rec.id ? {
        ...r,
        status,
        markedBy: "teacher"
      } : r));
    } finally {
      setUpdatingId(null);
    }
  };
  return <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
        Course-Wise Attendance Records
      </h1>
      <p className="mt-1 text-sm text-[var(--mu)]">
        Review student check-ins and update Present, Late, or Absent statuses directly.
      </p>
    </div>

    {loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
      <Loader2 className="h-4 w-4 animate-spin text-[var(--ac)]" />
      Loading attendance…
    </div> : records.length === 0 ? <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-10 text-center text-sm text-[var(--mu)]">
      No student attendance records have been submitted yet.
    </div> : <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
      <table className="w-full min-w-[700px] text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
            <th className="px-5 py-3.5">Student</th>
            <th className="px-4 py-3.5">Course</th>
            <th className="px-4 py-3.5">Session</th>
            <th className="px-4 py-3.5">Date</th>
            <th className="px-5 py-3.5 text-right">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--bd)]">
          {records.map((rec) => <tr key={rec.id}>
            <td className="px-5 py-3.5 font-semibold text-[var(--tx)]">
              {rec.studentName}
            </td>
            <td className="px-4 py-3.5 text-[var(--mu)]">{rec.courseTitle}</td>
            <td className="px-4 py-3.5 text-[var(--tx)]">{rec.sessionTitle}</td>
            <td className="px-4 py-3.5 text-xs text-[var(--mu)] tabular-nums">
              {rec.sessionDate}
            </td>
            <td className="px-5 py-3.5 text-right">
              <div className="inline-flex items-center gap-2">
                {updatingId === rec.id && <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--ac)]" />}
                <select value={rec.status} disabled={updatingId === rec.id} onChange={(e) => handleUpdate(rec, e.target.value)} className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--tx)]">
                  <option value="present">Present</option>
                  <option value="late">Late</option>
                  <option value="absent">Absent</option>
                </select>
              </div>
            </td>
          </tr>)}
        </tbody>
      </table>
    </div>}
  </div>;
}
