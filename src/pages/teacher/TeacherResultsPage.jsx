import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { fetchAllTestAttempts } from "../../services/lmsService";
export function TeacherResultsPage() {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    fetchAllTestAttempts().then((list) => {
      if (active) setAttempts(list);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);
  return <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Student Exam Results
      </h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Review submitted MCQ exam attempts across all SSC, HSC, and Admission students.
      </p>
    </div>

    {loading ? <div className="flex items-center gap-2 py-12 text-sm text-slate-500">
      <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
      Loading results…
    </div> : attempts.length === 0 ? <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
      No exam attempts recorded yet.
    </div> : <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834]">
      <table className="w-full min-w-[620px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#182246] text-xs font-semibold text-slate-600 dark:text-slate-300">
            <th className="px-5 py-3.5">Exam</th>
            <th className="px-4 py-3.5">Track</th>
            <th className="px-4 py-3.5">Student ID</th>
            <th className="px-4 py-3.5 text-right">Score</th>
            <th className="px-5 py-3.5 text-right">Correct / Wrong</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {attempts.map((att) => <tr key={att.id}>
            <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
              {att.testTitle}
            </td>
            <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">{att.track}</td>
            <td className="px-4 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400">
              {att.studentId.slice(0, 10)}…
            </td>
            <td className="px-4 py-3.5 text-right font-bold text-slate-900 dark:text-white tabular-nums">
              {att.score}/{att.totalMarks}
            </td>
            <td className="px-5 py-3.5 text-right text-slate-600 dark:text-slate-300 tabular-nums">
              {att.correctCount} / {att.wrongCount}
            </td>
          </tr>)}
        </tbody>
      </table>
    </div>}
  </div>;
}
