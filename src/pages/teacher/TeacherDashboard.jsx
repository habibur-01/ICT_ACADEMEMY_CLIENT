import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, ClipboardList, Loader2, MessageSquare, Video } from "lucide-react";
import { api } from "../../api/client";

export function TeacherDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    assignedCourses: 0,
    discussionPosts: 0,
    totalStudents: 0,
    totalAttempts: 0,
    scheduledLive: 0,
    upcomingClasses: [],
  });

  useEffect(() => {
    let active = true;
    api
      .get("/api/teacher/dashboard")
      .then((res) => {
        if (!active) return;
        const payload = res.data?.data ?? res.data ?? {};
        setStats({
          assignedCourses: Number(payload.assignedCourses || 0),
          discussionPosts: Number(payload.discussionPosts || 0),
          totalStudents: Number(payload.totalStudents ?? payload.totalEnrollments ?? 0),
          totalAttempts: Number(payload.totalAttempts || 0),
          scheduledLive: Number(payload.scheduledLive || 0),
          upcomingClasses: Array.isArray(payload.upcomingClasses)
            ? payload.upcomingClasses
            : [],
        });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-indigo-500" />
        Loading teacher dashboard…
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Teacher Overview
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Support students, schedule live sessions, publish exams, and evaluate submissions.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Assigned Courses</p>
          <p className="mt-2 text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 tabular-nums">
            {stats.assignedCourses}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">My Students</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {stats.totalStudents}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Batch Discussions</p>
          <p className="mt-2 text-3xl font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
            {stats.discussionPosts}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Exam Submissions</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {stats.totalAttempts}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Scheduled Live Classes</p>
          <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {stats.scheduledLive}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link
          to="/teacher/discussions"
          className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 hover:border-[var(--ac)] transition-colors"
        >
          <MessageSquare className="h-6 w-6 text-[var(--ac)] mb-3" />
          <h2 className="text-base font-bold text-[var(--tx)]">
            Batch Discussion Forum
          </h2>
          <p className="mt-1 text-xs text-[var(--mu)]">
            Answer course-wise student questions and share lesson materials.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ac)]">
            Open Batch Forum <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <Link
          to="/teacher/live-classes"
          className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 hover:border-[var(--ok)] transition-colors"
        >
          <Video className="h-6 w-6 text-[var(--ok)] mb-3" />
          <h2 className="text-base font-bold text-[var(--tx)]">
            Schedule Live Class
          </h2>
          <p className="mt-1 text-xs text-[var(--mu)]">
            Create upcoming batch live sessions and take attendance.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ok)]">
            Manage Classes <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <Link
          to="/teacher/exams"
          className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 hover:border-[var(--pr)] transition-colors"
        >
          <ClipboardList className="h-6 w-6 text-[var(--pr)] mb-3" />
          <h2 className="text-base font-bold text-[var(--tx)]">
            Exams & Assessments
          </h2>
          <p className="mt-1 text-xs text-[var(--mu)]">
            Create MCQ/Written exams, add questions, and evaluate submissions.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--pr)]">
            Open Exams <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </div>

      {stats.upcomingClasses.length > 0 && (
        <section className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--tx)]">
              Upcoming Live Classes
            </h2>
            <Link
              to="/teacher/live-classes"
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {stats.upcomingClasses.map((cls) => (
              <div
                key={cls.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[var(--bd)] bg-[var(--bg)] p-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[var(--tx)]">
                    {cls.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--mu)]">
                    {cls.course?.title}
                    {cls.batch?.name ? ` · ${cls.batch.name}` : ""}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-[var(--mu)] shrink-0">
                  <Calendar className="h-3.5 w-3.5" />
                  {new Date(cls.starts_at).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
