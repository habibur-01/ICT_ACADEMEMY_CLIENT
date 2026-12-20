import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Loader2, MessageSquare, Video, ClipboardList } from "lucide-react";
import { fetchAllDoubts, fetchAllEnrollments, fetchAllTestAttempts, fetchLiveClasses } from "../../services/lmsService";
export function TeacherDashboard() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    openDoubts: 0,
    totalEnrollments: 0,
    totalAttempts: 0,
    scheduledLive: 0
  });
  useEffect(() => {
    let active = true;
    Promise.all([
      fetchAllDoubts().catch(() => []),
      fetchAllEnrollments().catch(() => []),
      fetchAllTestAttempts().catch(() => []),
      fetchLiveClasses().catch(() => [])
    ]).then(([doubts, enrollments, attempts, live]) => {
      if (!active) return;
      setStats({
        openDoubts: doubts.filter((d) => d.status === "open").length,
        totalEnrollments: enrollments.length,
        totalAttempts: attempts.length,
        scheduledLive: live.length
      });
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);
  if (loading) {
    return <div className="flex items-center justify-center py-24 text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin mr-2 text-indigo-500" />
      Loading teacher dashboard…
    </div>;
  }
  return <div className="space-y-8">
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Teacher Overview
      </h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Support students, schedule live sessions, publish new MCQs, and monitor quiz results.
      </p>
    </div>

    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
        <p className="text-xs text-slate-500 dark:text-slate-400">Open Doubts</p>
        <p className="mt-2 text-3xl font-extrabold text-amber-600 dark:text-amber-400 tabular-nums">
          {stats.openDoubts}
        </p>
      </div>
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
        <p className="text-xs text-slate-500 dark:text-slate-400">Batch Enrollments</p>
        <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
          {stats.totalEnrollments}
        </p>
      </div>
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
        <p className="text-xs text-slate-500 dark:text-slate-400">Exam Submissions</p>
        <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
          {stats.totalAttempts}
        </p>
      </div>
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
        <p className="text-xs text-slate-500 dark:text-slate-400">Custom Live Classes</p>
        <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
          {stats.scheduledLive}
        </p>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      <Link to="/teacher/messages" className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 hover:border-[var(--ac)] transition-colors">
        <MessageSquare className="h-6 w-6 text-[var(--ac)] mb-3" />
        <h2 className="text-base font-bold text-[var(--tx)]">
          Messages & Doubt Queue
        </h2>
        <p className="mt-1 text-xs text-[var(--mu)]">
          Review open student questions and post detailed chapter solutions.
        </p>
        <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ac)]">
          Open Messages <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </Link>

      <Link to="/teacher/live-classes" className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 hover:border-[var(--ok)] transition-colors">
        <Video className="h-6 w-6 text-[var(--ok)] mb-3" />
        <h2 className="text-base font-bold text-[var(--tx)]">
          Schedule Live Class
        </h2>
        <p className="mt-1 text-xs text-[var(--mu)]">
          Create upcoming live sessions visible immediately in the Student Portal.
        </p>
        <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ok)]">
          Manage Classes <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </Link>

      <Link to="/teacher/exams" className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 hover:border-[var(--pr)] transition-colors">
        <ClipboardList className="h-6 w-6 text-[var(--pr)] mb-3" />
        <h2 className="text-base font-bold text-[var(--tx)]">
          Exams & MCQ Bank
        </h2>
        <p className="mt-1 text-xs text-[var(--mu)]">
          Create chapter exams and add timed MCQ questions with explanations.
        </p>
        <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--pr)]">
          Open Exams <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </Link>
    </div>
  </div>;
}
