import { useEffect, useMemo, useState } from "react";
import { BarChart3, CalendarCheck, Download, Loader2, TrendingUp } from "lucide-react";
import { CATALOG_COURSES } from "../../data/catalog";
import { fetchAllAttendance, fetchAllTestAttempts, fetchAllUsers } from "../../services/lmsService";
import { downloadCsv } from "../../lib/csv";
import { AdminRevenuePage } from "./AdminRevenuePage";
export function AdminReportsPage() {
  const [activeTab, setActiveTab] = useState("attendance");
  const [loading, setLoading] = useState(true);
  const [attendance, setAttendance] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [users, setUsers] = useState([]);
  const [courseFilter, setCourseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [trackFilter, setTrackFilter] = useState("all");
  useEffect(() => {
    let active = true;
    Promise.all([
      fetchAllAttendance().catch(() => []),
      fetchAllTestAttempts().catch(() => []),
      fetchAllUsers().catch(() => [])
    ]).then(([attList, testList, userList]) => {
      if (!active) return;
      setAttendance(attList);
      setAttempts(testList);
      setUsers(userList);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);
  const userMap = useMemo(() => new Map(users.map((u) => [u.uid, u])), [users]);
  const filteredAttendance = useMemo(() => attendance.filter((a) => {
    if (courseFilter !== "all" && a.courseId !== courseFilter) return false;
    if (statusFilter !== "all" && a.status !== statusFilter) return false;
    return true;
  }), [
    attendance,
    courseFilter,
    statusFilter
  ]);
  const filteredAttempts = useMemo(() => attempts.filter((t) => trackFilter === "all" || t.track === trackFilter), [attempts, trackFilter]);
  const avgScorePercent = useMemo(() => {
    if (filteredAttempts.length === 0) return 0;
    const sum = filteredAttempts.reduce((acc, t) => acc + t.score / Math.max(1, t.totalMarks) * 100, 0);
    return Math.round(sum / filteredAttempts.length);
  }, [filteredAttempts]);
  const presentRate = useMemo(() => {
    if (filteredAttendance.length === 0) return 0;
    const okCount = filteredAttendance.filter((a) => a.status === "present" || a.status === "late").length;
    return Math.round(okCount / filteredAttendance.length * 100);
  }, [filteredAttendance]);
  const handleExportAttendance = () => {
    downloadCsv("ictacademyyy-attendance-report.csv", [
      "Student",
      "Course",
      "Session",
      "Date",
      "Status",
      "Marked By"
    ], filteredAttendance.map((a) => [
      a.studentName,
      a.courseTitle,
      a.sessionTitle,
      a.sessionDate,
      a.status,
      a.markedBy
    ]));
  };
  const handleExportTests = () => {
    downloadCsv("ictacademyyy-test-results.csv", [
      "Student",
      "Test Title",
      "Track",
      "Score",
      "Total Marks",
      "Correct",
      "Wrong",
      "Time (s)"
    ], filteredAttempts.map((t) => [
      userMap.get(t.studentId)?.displayName ?? t.studentId,
      t.testTitle,
      t.track,
      t.score,
      t.totalMarks,
      t.correctCount,
      t.wrongCount,
      t.timeTakenSeconds
    ]));
  };
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
          Reports & Analytics
        </h1>
        <p className="mt-1 text-sm text-[var(--mu)]">
          Review course-wise attendance, MCQ exam attempts, and revenue analytics across all tracks.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setActiveTab("attendance")} className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${activeTab === "attendance" ? "bg-[var(--ok)] text-white" : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"}`}>
          <CalendarCheck className="h-3.5 w-3.5" />
          Attendance ({attendance.length})
        </button>
        <button type="button" onClick={() => setActiveTab("tests")} className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${activeTab === "tests" ? "bg-[var(--ac)] text-white" : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"}`}>
          <BarChart3 className="h-3.5 w-3.5" />
          MCQ Results ({attempts.length})
        </button>
        <button type="button" onClick={() => setActiveTab("revenue")} className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${activeTab === "revenue" ? "bg-[var(--pr)] text-white" : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"}`}>
          <TrendingUp className="h-3.5 w-3.5" />
          Revenue Analytics
        </button>
      </div>
    </div>

    {activeTab === "revenue" ? <AdminRevenuePage embedded /> : loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
      <Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
      Loading reports…
    </div> : activeTab === "attendance" ? <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <select value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)} aria-label="Filter by course" className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--tx)]">
            <option value="all">All Courses</option>
            {CATALOG_COURSES.map((c) => <option key={c.id} value={c.id}>
              {c.title}
            </option>)}
          </select>

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status" className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--tx)]">
            <option value="all">All Statuses</option>
            <option value="present">Present</option>
            <option value="late">Late</option>
            <option value="absent">Absent</option>
          </select>

          <span className="text-xs font-semibold text-[var(--ok)] tabular-nums">
            Present/Late Rate: {presentRate}%
          </span>
        </div>

        <button type="button" onClick={handleExportAttendance} disabled={filteredAttendance.length === 0} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)] disabled:opacity-50">
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      {filteredAttendance.length === 0 ? <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-10 text-center text-sm text-[var(--mu)]">
        No attendance records match the current filter.
      </div> : <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
              <th className="px-5 py-3.5">Student</th>
              <th className="px-4 py-3.5">Course</th>
              <th className="px-4 py-3.5">Session</th>
              <th className="px-4 py-3.5">Date</th>
              <th className="px-4 py-3.5">Marked By</th>
              <th className="px-5 py-3.5 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--bd)]">
            {filteredAttendance.map((a) => <tr key={a.id} className="hover:bg-[var(--bg)]/50">
              <td className="px-5 py-3.5 font-semibold text-[var(--tx)]">
                {a.studentName}
              </td>
              <td className="px-4 py-3.5 text-xs text-[var(--mu)]">{a.courseTitle}</td>
              <td className="px-4 py-3.5 text-xs text-[var(--tx)]">{a.sessionTitle}</td>
              <td className="px-4 py-3.5 text-xs text-[var(--mu)] tabular-nums">
                {a.sessionDate}
              </td>
              <td className="px-4 py-3.5 text-xs capitalize text-[var(--mu)]">
                {a.markedBy}
              </td>
              <td className="px-5 py-3.5 text-right">
                <span className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${a.status === "present" ? "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]" : a.status === "late" ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400" : "border-[var(--pr)]/30 bg-[var(--pr)]/10 text-[var(--pr)]"}`}>
                  {a.status}
                </span>
              </td>
            </tr>)}
          </tbody>
        </table>
      </div>}
    </div> : <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <select value={trackFilter} onChange={(e) => setTrackFilter(e.target.value)} aria-label="Filter by track" className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--tx)]">
            <option value="all">All Tracks</option>
            <option value="SSC">SSC</option>
            <option value="HSC">HSC</option>
            <option value="Admission">Admission</option>
          </select>

          <span className="text-xs font-semibold text-[var(--ac)] tabular-nums">
            Average Score: {avgScorePercent}%
          </span>
        </div>

        <button type="button" onClick={handleExportTests} disabled={filteredAttempts.length === 0} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)] disabled:opacity-50">
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      {filteredAttempts.length === 0 ? <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-10 text-center text-sm text-[var(--mu)]">
        No MCQ test attempts recorded yet.
      </div> : <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
              <th className="px-5 py-3.5">Student</th>
              <th className="px-4 py-3.5">Exam</th>
              <th className="px-4 py-3.5">Track</th>
              <th className="px-4 py-3.5 text-right">Score</th>
              <th className="px-4 py-3.5 text-right">Correct / Wrong</th>
              <th className="px-5 py-3.5 text-right">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--bd)]">
            {filteredAttempts.map((t) => {
              const student = userMap.get(t.studentId);
              const pct = Math.round(t.score / Math.max(1, t.totalMarks) * 100);
              return <tr key={t.id} className="hover:bg-[var(--bg)]/50">
                <td className="px-5 py-3.5 font-semibold text-[var(--tx)]">
                  {student?.displayName ?? t.studentId}
                </td>
                <td className="px-4 py-3.5 text-xs text-[var(--tx)]">{t.testTitle}</td>
                <td className="px-4 py-3.5 text-xs text-[var(--mu)]">{t.track}</td>
                <td className="px-4 py-3.5 text-right font-bold text-[var(--tx)] tabular-nums">
                  {t.score}/{t.totalMarks}{" "}
                  <span className="text-[11px] font-medium text-[var(--ok)]">({pct}%)</span>
                </td>
                <td className="px-4 py-3.5 text-right text-xs tabular-nums">
                  <span className="text-[var(--ok)] font-semibold">{t.correctCount}</span> /{" "}
                  <span className="text-[var(--pr)] font-semibold">{t.wrongCount}</span>
                </td>
                <td className="px-5 py-3.5 text-right text-xs text-[var(--mu)] tabular-nums">
                  {Math.floor(t.timeTakenSeconds / 60)}m {t.timeTakenSeconds % 60}s
                </td>
              </tr>;
            })}
          </tbody>
        </table>
      </div>}
    </div>}
  </div>;
}
