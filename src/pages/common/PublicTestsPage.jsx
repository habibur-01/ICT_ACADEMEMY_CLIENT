import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardCheck, Clock, Lock } from 'lucide-react';
import { CATALOG_TESTS } from '../../data/catalog';
import { useAuth } from '../../context/AuthContext';


export function PublicTestsPage() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#6D286B] dark:text-[#E879F9]">
          MCQ Practice & Model Tests
        </h1>
        <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Timed exams for SSC, HSC, and University Admission ICT. Sign in to save every attempt,
          score, and chapter accuracy breakdown to your student dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {CATALOG_TESTS.map((test) => {
          const targetUrl = `/student/tests/${test.id}`;
          return (
            <div
              key={test.id}
              className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-6"
            >
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {test.track} · {test.difficulty}
                </span>
                <span
                  className={
                    test.isFree
                      ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                      : 'inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400'
                  }
                >
                  {!test.isFree && <Lock className="h-3 w-3" />}
                  {test.isFree ? 'Free' : 'Student Portal'}
                </span>
              </div>

              <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white leading-snug">
                {test.title}
              </h2>

              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                {test.chapter} · {test.questions.length} MCQs · {test.totalMarks} marks
              </p>

              <div className="mt-4 flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  {test.durationMinutes} min
                </span>
                <span className="inline-flex items-center gap-1">
                  <ClipboardCheck className="h-3.5 w-3.5 text-slate-400" />
                  Instant grading
                </span>
              </div>

              <Link
                to={user ? targetUrl : `/login?from=${encodeURIComponent(targetUrl)}`}
                className="mt-auto pt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B1026] dark:bg-[#EE3B2B] hover:bg-[#182246] dark:hover:bg-[#D62F20] px-4 py-2.5 text-sm font-semibold text-white transition-colors"
              >
                {user ? 'Start Exam' : 'Sign In & Start'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
