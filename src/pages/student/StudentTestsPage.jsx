import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ClipboardCheck, Clock, Loader2 } from "lucide-react";
import { CATALOG_TESTS } from "../../data/catalog";
import { useAuth } from "../../context/AuthContext";
import { fetchMyTestAttempts } from "../../services/lmsService";
export function StudentTestsPage() {
  const { user, authReady } = useAuth();
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    fetchMyTestAttempts(user.uid).then((list) => {
      if (active) setAttempts(list);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [authReady, user]);
  return <div className="space-y-8">
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        MCQ Practice & Exams
      </h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Take timed mock tests with instant explanations and permanent score history.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {CATALOG_TESTS.map((test) => {
        const past = attempts.filter((a) => a.testId === test.id);
        const best = past.length > 0 ? Math.max(...past.map((a) => a.score)) : null;
        return <div key={test.id} className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-6">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              {test.track} · {test.difficulty}
            </span>
            {best !== null && <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
              Best: {best}/{test.totalMarks}
            </span>}
          </div>
          <h2 className="mt-2.5 text-lg font-bold text-slate-900 dark:text-white leading-snug">
            {test.title}
          </h2>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {test.chapter} · {test.questions.length} base MCQs
          </p>
          <div className="mt-3 flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              {test.durationMinutes} min
            </span>
            <span className="inline-flex items-center gap-1">
              <ClipboardCheck className="h-3.5 w-3.5 text-slate-400" />
              {past.length} attempt{past.length === 1 ? "" : "s"}
            </span>
          </div>

          <Link to={`/student/tests/${test.id}`} className="mt-auto pt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] px-4 py-2.5 text-sm font-semibold text-white transition-colors">
            {past.length > 0 ? "Retake Exam" : "Start Exam"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>;
      })}
    </div>

    {/* Attempt History Table */}
    <section className="space-y-3">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">
        My Attempt History
      </h2>
      {loading ? <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin text-[#EE3B2B]" />
        Loading history…
      </div> : attempts.length === 0 ? <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-8 text-center text-sm text-slate-500 dark:text-slate-400">
        You haven’t submitted any MCQ exams yet.
      </div> : <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834]">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#182246] text-xs font-semibold text-slate-600 dark:text-slate-300">
              <th className="px-5 py-3">Exam</th>
              <th className="px-4 py-3">Track</th>
              <th className="px-4 py-3 text-right">Score</th>
              <th className="px-4 py-3 text-right">Correct / Wrong</th>
              <th className="px-5 py-3 text-right">Time Taken</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {attempts.map((att) => <tr key={att.id}>
              <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">
                {att.testTitle}
              </td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{att.track}</td>
              <td className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white tabular-nums">
                {att.score}/{att.totalMarks}
              </td>
              <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300 tabular-nums">
                {att.correctCount} / {att.wrongCount}
              </td>
              <td className="px-5 py-3 text-right text-slate-600 dark:text-slate-300 tabular-nums">
                {Math.floor(att.timeTakenSeconds / 60)}m {att.timeTakenSeconds % 60}s
              </td>
            </tr>)}
          </tbody>
        </table>
      </div>}
    </section>
  </div>;
}
