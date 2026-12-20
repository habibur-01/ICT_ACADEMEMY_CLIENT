import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarCheck, Loader2, Search, Users } from "lucide-react";
import { CATALOG_COURSES } from "../../data/catalog";
import { fetchAllAttendance, fetchAllEnrollments, fetchAllTestAttempts } from "../../services/lmsService";
export function TeacherStudentsPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [courseFilter, setCourseFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  useEffect(() => {
    let active = true;
    Promise.all([
      fetchAllEnrollments().catch(() => []),
      fetchAllAttendance().catch(() => []),
      fetchAllTestAttempts().catch(() => [])
    ]).then(([enrList, attList, testList]) => {
      if (!active) return;
      setEnrollments(enrList);
      setAttendance(attList);
      setAttempts(testList);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);
  const nameByStudentId = useMemo(() => {
    const map = new Map();
    for (const a of attendance) {
      if (a.studentName) map.set(a.studentId, a.studentName);
    }
    return map;
  }, [attendance]);
  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return enrollments.filter((e) => {
      if (courseFilter !== "all" && e.courseId !== courseFilter) return false;
      if (!q) return true;
      const name = (nameByStudentId.get(e.studentId) ?? "").toLowerCase();
      return name.includes(q) || e.courseTitle.toLowerCase().includes(q) || e.studentId.toLowerCase().includes(q);
    });
  }, [
    enrollments,
    courseFilter,
    searchTerm,
    nameByStudentId
  ]);
  const uniqueStudents = useMemo(() => new Set(enrollments.map((e) => e.studentId)).size, [enrollments]);
  const studentAttemptsCount = (studentId) => attempts.filter((t) => t.studentId === studentId).length;
  const studentAttendanceRate = (studentId, courseId) => {
    const list = attendance.filter((a) => a.studentId === studentId && a.courseId === courseId);
    if (list.length === 0) return "—";
    const present = list.filter((a) => a.status === "present" || a.status === "late").length;
    return `${Math.round(present / list.length * 100)}%`;
  };
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
          My Students
        </h1>
        <p className="mt-1 text-sm text-[var(--mu)]">
          Track enrolled learners, course completion, attendance rates, and quiz activity.
        </p>
      </div>

      <Link to="/teacher/attendance" className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ok)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
        <CalendarCheck className="h-3.5 w-3.5" />
        Mark Attendance
      </Link>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
        <p className="text-xs text-[var(--mu)]">Unique Enrolled Students</p>
        <p className="mt-1 text-2xl font-extrabold text-[var(--tx)] tabular-nums">
          {uniqueStudents}
        </p>
      </div>
      <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
        <p className="text-xs text-[var(--mu)]">Total Enrollments</p>
        <p className="mt-1 text-2xl font-extrabold text-[var(--ac)] tabular-nums">
          {enrollments.length}
        </p>
      </div>
      <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4">
        <p className="text-xs text-[var(--mu)]">Active Paid Seats</p>
        <p className="mt-1 text-2xl font-extrabold text-[var(--ok)] tabular-nums">
          {enrollments.filter((e) => e.paymentStatus === "paid").length}
        </p>
      </div>
    </div>

    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-3.5">
      <div className="relative flex-1 min-w-[200px]">
        <Search className="h-3.5 w-3.5 text-[var(--mu)] absolute left-3 top-1/2 -translate-y-1/2" />
        <input type="search" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search student name, ID, or course…" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] pl-9 pr-3 py-2 text-xs text-[var(--tx)] placeholder:text-[var(--mu)]" />
      </div>

      <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} aria-label="Filter students by course" className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--tx)]">
        <option value="all">All Courses</option>
        {CATALOG_COURSES.map((c) => <option key={c.id} value={c.id}>
          {c.title}
        </option>)}
      </select>
    </div>

    {loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
      <Loader2 className="h-4 w-4 animate-spin text-[var(--ac)]" />
      Loading enrolled students…
    </div> : filtered.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
      <Users className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
      <p className="text-sm font-semibold text-[var(--tx)]">No students found</p>
    </div> : <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
      <table className="w-full min-w-[740px] text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
            <th className="px-5 py-3.5">Student</th>
            <th className="px-4 py-3.5">Course</th>
            <th className="px-4 py-3.5 text-center">Progress</th>
            <th className="px-4 py-3.5 text-center">Attendance</th>
            <th className="px-4 py-3.5 text-center">Quiz Attempts</th>
            <th className="px-5 py-3.5 text-right">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--bd)]">
          {filtered.map((enr) => {
            const name = nameByStudentId.get(enr.studentId) ?? `Student ${enr.studentId.slice(0, 6)}`;
            return <tr key={enr.id} className="hover:bg-[var(--bg)]/50">
              <td className="px-5 py-3.5">
                <p className="font-semibold text-[var(--tx)]">{name}</p>
                <p className="text-[11px] font-mono text-[var(--mu)]">
                  {enr.studentId.slice(0, 12)}…
                </p>
              </td>
              <td className="px-4 py-3.5 text-xs text-[var(--tx)]">
                {enr.courseTitle} ({enr.track})
              </td>
              <td className="px-4 py-3.5 text-center">
                <span className="text-xs font-bold text-[var(--ac)] tabular-nums">
                  {enr.progressPercent}%
                </span>
              </td>
              <td className="px-4 py-3.5 text-center text-xs font-semibold text-[var(--ok)] tabular-nums">
                {studentAttendanceRate(enr.studentId, enr.courseId)}
              </td>
              <td className="px-4 py-3.5 text-center text-xs text-[var(--mu)] tabular-nums">
                {studentAttemptsCount(enr.studentId)}
              </td>
              <td className="px-5 py-3.5 text-right">
                <span className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${enr.paymentStatus === "paid" ? "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]" : "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"}`}>
                  {enr.paymentStatus}
                </span>
              </td>
            </tr>;
          })}
        </tbody>
      </table>
    </div>}
  </div>;
}
