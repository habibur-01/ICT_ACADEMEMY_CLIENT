import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, Loader2, MessageSquare, Video } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../api/client";

export function StudentDashboard() {
  const { user, profile, authReady } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState(null);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    setLoading(true);
    api
      .get("/api/student/dashboard")
      .then((res) => {
        if (!active) return;
        setDashboard(res.data?.data ?? res.data ?? null);
      })
      .catch(() => {
        if (!active) return;
        setDashboard(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const enrollments = dashboard?.enrollments ?? [];
  const attempts = dashboard?.attempts ?? [];
  const recommendedCourses = dashboard?.recommendedCourses ?? [];
  const nextLive = dashboard?.nextLive ?? null;
  const kpis = dashboard?.kpis ?? {};
  const completedLessons = Number(kpis.completedLessons ?? 0);
  const avgScore = Number(kpis.avgScore ?? 0);
  const openDoubts = Number(kpis.openDoubts ?? 0);
  const studentName =
    dashboard?.student?.name || profile?.displayName || user?.name || "Student";
  if (loading) {
    return <div className="flex items-center justify-center py-24 text-slate-500 dark:text-slate-400">
      <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#EE3B2B]" />
      Loading your learning workspace…
    </div>;
  }
  return <div className="space-y-8">
    {/* Welcome Banner */}
    {/* Welcome Banner */}
      <section className="hero-atmosphere rounded-2xl p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <p className="text-xs font-medium text-indigo-200">
            Student Dashboard · {profile?.track ?? 'HSC'} Track
          </p>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Welcome back, {studentName.split(" ")[0]}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-slate-200 leading-relaxed">
            Pick up where you left off, join today’s live class, practice timed MCQs, or post a
            doubt directly to your instructors.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            to="/student/courses"
            className="inline-flex items-center gap-2 rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] px-4 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap"
          >
            My Courses
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/student/tests"
            className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 hover:bg-white/15 px-4 py-2.5 text-sm font-semibold text-white transition-colors whitespace-nowrap"
          >
            Take MCQ Test
          </Link>
        </div>
      </section>

    {/* 4 KPI Strip */}
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-5">
        <p className="text-xs font-medium text-[var(--mu)]">Enrolled Batches</p>
        <p className="mt-2 text-3xl font-extrabold text-[var(--tx)] tabular-nums">
          {enrollments.length}
        </p>
        <Link to="/student/courses" className="mt-2 inline-block text-xs font-semibold text-[var(--ac)] hover:underline">
          View courses →
        </Link>
      </div>

      <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-5">
        <p className="text-xs font-medium text-[var(--mu)]">Lessons Completed</p>
        <p className="mt-2 text-3xl font-extrabold text-[var(--tx)] tabular-nums">
          {completedLessons}
        </p>
        <Link to="/student/resources" className="mt-2 inline-block text-xs font-semibold text-[var(--ac)] hover:underline">
          Tutorials & notes →
        </Link>
      </div>

      <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-5">
        <p className="text-xs font-medium text-[var(--mu)]">Avg MCQ Score</p>
        <p className="mt-2 text-3xl font-extrabold text-[var(--tx)] tabular-nums">
          {attempts.length > 0 ? `${avgScore}%` : "—"}
        </p>
        <Link to="/student/attendance" className="mt-2 inline-block text-xs font-semibold text-[var(--ac)] hover:underline">
          Attendance →
        </Link>
      </div>

      <div className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-5">
        <p className="text-xs font-medium text-[var(--mu)]">Open Doubts</p>
        <p className="mt-2 text-3xl font-extrabold text-[var(--tx)] tabular-nums">
          {openDoubts}
        </p>
        <Link to="/student/certificates" className="mt-2 inline-block text-xs font-semibold text-[var(--ok)] hover:underline">
          Certificates →
        </Link>
      </div>
    </section>

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Active Enrolled Courses */}
      <section className="lg:col-span-2 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Continue Learning
          </h2>
          <Link to="/student/courses" className="text-xs font-semibold text-[#0452B5] dark:text-[#FF7A5C] hover:underline">
            See all
          </Link>
        </div>

        {enrollments.length === 0 ? <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-8 text-center">
          <BookOpen className="mx-auto h-9 w-9 text-slate-300 dark:text-slate-600 mb-3" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            You haven’t enrolled in a batch yet
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Start with our free HSC ICT Foundation Starter or browse regular batches.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link to="/courses/hsc-free-foundation" className="rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] px-4 py-2 text-sm font-semibold text-white">
              Start Free Course
            </Link>
            <Link to="/courses" className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
              Explore Catalog
            </Link>
          </div>
        </div> : <div className="space-y-3">
          {enrollments.map((enr) => {
            return <div key={enr.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="h-14 w-16 shrink-0 rounded-lg bg-indigo-700 flex items-end p-2">
                  <span className="text-[11px] font-bold text-white">{enr.track}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {enr.courseTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {enr.completedLessonsCount}/{enr.totalLessonsCount} lessons ·{" "}
                    {enr.progressPercent}% complete · Payment: {enr.paymentStatus}
                  </p>
                  <div className="mt-2 h-1.5 w-full max-w-xs rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full bg-[#EE3B2B] transition-all" style={{ width: `${Math.min(100, Math.max(0, enr.progressPercent))}%` }} />
                  </div>
                </div>
              </div>

              <Link to={`/student/courses/${enr.courseId}`} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0B1026] dark:bg-[#EE3B2B] hover:bg-[#182246] dark:hover:bg-[#D62F20] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0">
                Open Player
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>;
          })}
        </div>}

        {/* Quick Preview of Recommended Courses */}
        {enrollments.length < 2 && recommendedCourses.length > 0 && <div className="pt-2">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
            Recommended courses
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recommendedCourses.map((c) => <Link key={c.id} to={`/courses/${c.id}`} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-4 hover:border-[#EE3B2B]/50 transition-colors">
              <p className="text-xs text-[#EE3B2B] font-semibold">
                {c.track} · {c.price === 0 ? "Free" : `৳${c.price.toLocaleString()}`}
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                {c.title}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {c.lessonCount} lessons
              </p>
            </Link>)}
          </div>
        </div>}
      </section>

      {/* Right Column: Live Class + Recent Exam Activity */}
      <section className="space-y-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#EE3B2B]">
              <Video className="h-4 w-4" />
              {nextLive?.status === "live" ? "Live Now" : "Next Live Class"}
            </span>
            <Link to="/student/live-classes" className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white">
              Schedule
            </Link>
          </div>
          {nextLive ? (() => {
            const nowMs = Date.now();
            const startMs = nextLive.starts_at ? new Date(nextLive.starts_at).getTime() : 0;
            const endMs = startMs + Number(nextLive.duration || 60) * 60000;
            const isJoinable =
              nextLive.status === "live" ||
              (startMs > 0 && nowMs >= startMs - 10 * 60000 && nowMs <= endMs);
            return <>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                {nextLive.title}
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {nextLive.instructorName} · {nextLive.scheduledDate} at {nextLive.startTime}
              </p>
              {isJoinable ? (
                <button
                  onClick={async () => {
                    try {
                      const res = await api.post(`/api/live-classes/${nextLive.id}/join`);
                      const url = res.data?.data?.zoom_url || nextLive.meetingUrl;
                      if (url) window.open(url, "_blank", "noopener,noreferrer");
                    } catch {
                      if (nextLive.meetingUrl) window.open(nextLive.meetingUrl, "_blank", "noopener,noreferrer");
                    }
                  }}
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors"
                >
                  Join Session
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  disabled
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-100 dark:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-500 cursor-not-allowed"
                >
                  Starts at {nextLive.startTime}
                </button>
              )}
            </>;
          })() : <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            No upcoming live classes scheduled right now.
          </p>}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <ClipboardCheck className="h-4 w-4 text-indigo-500" />
              Recent MCQ Results
            </span>
            <Link to="/student/tests" className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white">
              All tests
            </Link>
          </div>
          {attempts.length === 0 ? <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            No exam attempts yet. Take a timed MCQ test to track your accuracy.
          </p> : <div className="space-y-2.5">
            {attempts.slice(0, 3).map((att) => <div key={att.id} className="flex items-center justify-between gap-2 text-xs border-b last:border-b-0 border-slate-100 dark:border-slate-800 pb-2 last:pb-0">
              <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                {att.testTitle}
              </span>
              <span className="font-bold text-slate-900 dark:text-white tabular-nums shrink-0">
                {att.score}/{att.totalMarks}
              </span>
            </div>)}
          </div>}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
            <MessageSquare className="h-4 w-4 text-[#EE3B2B]" />
            24/7 Doubt Desk
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            Stuck on a Boolean simplification, C loop, or SQL query? Ask our instructors.
          </p>
          <Link to="/student/doubts" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0452B5] dark:text-[#FF7A5C] hover:underline">
            Ask a Question <CheckCircle2 className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    </div>
  </div>;
}
