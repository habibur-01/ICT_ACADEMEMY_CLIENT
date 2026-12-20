import { useEffect, useState } from "react";
import { Award, Loader2, Printer } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { fetchMyEnrollments, fetchMyTestAttempts } from "../../services/lmsService";
export function StudentProgressPage() {
  const { user, profile, authReady } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    Promise.all([fetchMyEnrollments(user.uid), fetchMyTestAttempts(user.uid)]).then(([enr, att]) => {
      if (!active) return;
      setEnrollments(enr);
      setAttempts(att);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [authReady, user]);
  if (loading) {
    return <div className="flex items-center justify-center py-24 text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#EE3B2B]" />
      Loading progress…
    </div>;
  }
  const completedCourses = enrollments.filter((e) => e.progressPercent >= 100);
  const totalCorrect = attempts.reduce((sum, a) => sum + a.correctCount, 0);
  const totalWrong = attempts.reduce((sum, a) => sum + a.wrongCount, 0);
  const accuracy = totalCorrect + totalWrong > 0 ? Math.round(totalCorrect / (totalCorrect + totalWrong) * 100) : 0;
  return <div className="space-y-8">
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Progress & Certificates
      </h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Course completion percentages, MCQ accuracy, and earned batch certificates.
      </p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">MCQ Accuracy</p>
        <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
          {totalCorrect + totalWrong > 0 ? `${accuracy}%` : "—"}
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          {totalCorrect} correct · {totalWrong} wrong
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Exams Completed</p>
        <p className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white tabular-nums">
          {attempts.length}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Certificates Unlocked
        </p>
        <p className="mt-2 text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
          {completedCourses.length}
        </p>
      </div>
    </div>

    <section className="space-y-4">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
        Batch Completion Breakdown
      </h2>
      {enrollments.length === 0 ? <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-8 text-sm text-slate-500 dark:text-slate-400">
        Enroll in a course and mark lessons complete to unlock certificates.
      </div> : <div className="space-y-3">
        {enrollments.map((enr) => <div key={enr.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="font-bold text-slate-900 dark:text-white">
              {enr.courseTitle}
            </span>
            <span className="font-bold text-slate-700 dark:text-slate-200 tabular-nums">
              {enr.progressPercent}%
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className={`h-full rounded-full transition-all ${enr.progressPercent >= 100 ? "bg-emerald-500" : "bg-[#EE3B2B]"}`} style={{ width: `${Math.min(100, Math.max(0, enr.progressPercent))}%` }} />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {enr.completedLessonsCount} of {enr.totalLessonsCount} lessons completed
          </p>
        </div>)}
      </div>}
    </section>

    {completedCourses.length > 0 && <section className="space-y-4">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
        Your Certificates
      </h2>
      {completedCourses.map((enr) => <div key={enr.id} className="rounded-2xl border border-emerald-300 dark:border-emerald-700 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-950/30 dark:to-[#111834] p-8 text-center space-y-3">
        <Award className="mx-auto h-10 w-10 text-emerald-600 dark:text-emerald-400" />
        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
          Certificate of Completion
        </p>
        <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          {profile?.displayName}
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          successfully completed <strong>{enr.courseTitle}</strong> ({enr.track} ICT) at
          ICTAcademyyy.
        </p>
        <button onClick={() => window.print()} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-semibold text-white print:hidden">
          <Printer className="h-3.5 w-3.5" />
          Print Certificate
        </button>
      </div>)}
    </section>}
  </div>;
}
