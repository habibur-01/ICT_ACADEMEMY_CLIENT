import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Clock,
  FileText,
  Loader2,
  Sparkles,
} from "lucide-react";
import { CATALOG_TESTS } from "../../data/catalog";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../api/client";
import { fetchMyTestAttempts } from "../../services/lmsService";
import { SelectField } from "../../components/ui";

export function StudentTestsPage() {
  const { user, authReady } = useAuth();
  const [activeTab, setActiveTab] = useState("course");
  const [courseExams, setCourseExams] = useState([]);
  const [courseAttempts, setCourseAttempts] = useState([]);
  const [mockAttempts, setMockAttempts] = useState([]);
  const [courseFilter, setCourseFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    setLoading(true);
    Promise.all([
      api.get("/api/student/exams").catch(() => null),
      fetchMyTestAttempts(user.uid).catch(() => []),
    ])
      .then(([examRes, mAtt]) => {
        if (!active) return;
        const payload = examRes?.data?.data ?? examRes?.data ?? {};
        setCourseExams(Array.isArray(payload.exams) ? payload.exams : []);
        setCourseAttempts(Array.isArray(payload.attempts) ? payload.attempts : []);
        setMockAttempts(Array.isArray(mAtt) ? mAtt : []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const enrolledCourseOptions = useMemo(() => {
    const map = new Map();
    for (const ex of courseExams) {
      if (ex.course?.id && !map.has(ex.course.id)) {
        map.set(ex.course.id, ex.course.title);
      }
    }
    return [
      { value: "all", label: "All Enrolled Courses" },
      ...Array.from(map.entries()).map(([id, title]) => ({
        value: String(id),
        label: title,
      })),
    ];
  }, [courseExams]);

  const visibleCourseExams = useMemo(() => {
    if (courseFilter === "all") return courseExams;
    return courseExams.filter((e) => String(e.course_id) === String(courseFilter));
  }, [courseExams, courseFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Exams & Practice Tests
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Attempt scheduled course/batch exams (MCQ & Written) or practice with free mock tests.
          </p>
        </div>

        {activeTab === "course" && enrolledCourseOptions.length > 1 && (
          <SelectField
            value={courseFilter}
            onChange={setCourseFilter}
            searchable
            searchPlaceholder="Filter by course..."
            className="min-w-[230px]"
            options={enrolledCourseOptions}
          />
        )}
      </div>

      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-200/70 dark:bg-[#111834] p-1 w-fit">
        <button
          onClick={() => setActiveTab("course")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === "course"
              ? "bg-white dark:bg-[#EE3B2B] text-slate-900 dark:text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300"
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          Course & Batch Exams ({courseExams.length})
        </button>
        <button
          onClick={() => setActiveTab("free")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            activeTab === "free"
              ? "bg-white dark:bg-[#EE3B2B] text-slate-900 dark:text-white shadow-xs"
              : "text-slate-600 dark:text-slate-300"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Free Practice Exams ({CATALOG_TESTS.length})
        </button>
      </div>

      {activeTab === "course" ? (
        <>
          {loading ? (
            <div className="flex items-center gap-2 py-12 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-[#EE3B2B]" />
              Loading course exams…
            </div>
          ) : visibleCourseExams.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-10 text-center">
              <FileText className="mx-auto mb-2 h-8 w-8 text-slate-400" />
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                No published course or batch exams yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                When your instructor publishes an MCQ or Written exam for your batch, it will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleCourseExams.map((exam) => {
                const now = Date.now();
                const startMs = exam.starts_at ? new Date(exam.starts_at).getTime() : null;
                const endMs = exam.ends_at ? new Date(exam.ends_at).getTime() : null;
                const isScheduled = exam.course?.delivery_mode !== "recorded";
                const isUpcoming = isScheduled && startMs && now < startMs;
                const isEnded = isScheduled && endMs && now > endMs;
                const alreadySubmitted = Number(exam.attempts_count || 0) > 0;
                const hasNoQuestions = Number(exam.question_count || 0) === 0;
                const prereqLocked =
                  exam.prerequisite_module && !exam.prerequisite_module.is_unlocked;

                return (
                  <div
                    key={exam.id}
                    className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-6"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-500 dark:text-slate-400 truncate">
                        {exam.course?.title}
                        {exam.batch?.name ? ` · ${exam.batch.name}` : ""}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase shrink-0 ${
                          exam.type === "written"
                            ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                            : "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300"
                        }`}
                      >
                        {exam.type}
                      </span>
                    </div>

                    <h2 className="mt-2.5 text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {exam.title}
                    </h2>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      {exam.question_count} questions · {exam.total_marks} total marks
                    </p>
                    <div className="mt-3 flex items-center gap-4 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {exam.duration} min
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <ClipboardCheck className="h-3.5 w-3.5 text-slate-400" />
                        {alreadySubmitted ? "Submitted" : "Not attempted"}
                      </span>
                    </div>

                    {isScheduled && (startMs || endMs) && (
                      <p className="mt-2 text-[11px] font-medium text-indigo-600 dark:text-indigo-300">
                        Window:{" "}
                        {startMs ? new Date(startMs).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "Now"}
                        {" – "}
                        {endMs ? new Date(endMs).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "Open"}
                      </p>
                    )}

                    <div className="mt-auto pt-5">
                      {alreadySubmitted ? (
                        <Link
                          to={`/student/tests/db-${exam.id}`}
                          className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 px-4 py-2.5 text-sm font-semibold text-emerald-700 dark:text-emerald-300 transition-colors"
                        >
                          View Submission
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      ) : isUpcoming ? (
                        <div className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                          Starts {new Date(startMs).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                        </div>
                      ) : isEnded ? (
                        <div className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-[#182246] px-4 py-2.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                          Exam Window Ended
                        </div>
                      ) : prereqLocked ? (
                        <div className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-700 dark:text-amber-300 text-center">
                          Locked · Complete {exam.prerequisite_module.title} (
                          {exam.prerequisite_module.completed_lessons}/
                          {exam.prerequisite_module.total_lessons})
                        </div>
                      ) : hasNoQuestions ? (
                        <div className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                          Upcoming · Questions Pending
                        </div>
                      ) : (
                        <Link
                          to={`/student/tests/db-${exam.id}`}
                          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] px-4 py-2.5 text-sm font-semibold text-white transition-colors"
                        >
                          Start Exam
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Course Exam Attempt History */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              My Exam Attempts
            </h2>
            {courseAttempts.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                You haven’t submitted any course or batch exams yet.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834]">
                <table className="w-full min-w-[620px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#182246] text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <th className="px-5 py-3">Exam</th>
                      <th className="px-4 py-3">Course / Batch</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {courseAttempts.map((att) => (
                      <tr key={att.id}>
                        <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">
                          {att.exam_title}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                          {att.course_title}
                          {att.batch_name ? ` · ${att.batch_name}` : ""}
                        </td>
                        <td className="px-4 py-3 text-xs font-semibold uppercase text-slate-600 dark:text-slate-300">
                          {att.exam_type}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                              att.status === "evaluated"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {att.status === "evaluated" ? "Evaluated" : "Pending Review"}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right font-bold text-slate-900 dark:text-white tabular-nums">
                          {att.total_score !== null
                            ? `${att.total_score} / ${att.total_marks}`
                            : "Pending"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      ) : (
        <>
          {/* Free Practice Mock Tests */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {CATALOG_TESTS.map((test) => {
              const past = mockAttempts.filter((a) => a.testId === test.id);
              const best = past.length > 0 ? Math.max(...past.map((a) => a.score)) : null;
              return (
                <div
                  key={test.id}
                  className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-6"
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {test.track} · {test.difficulty}
                    </span>
                    {best !== null && (
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                        Best: {best}/{test.totalMarks}
                      </span>
                    )}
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

                  <div className="mt-auto pt-5">
                    <Link
                      to={`/student/tests/${test.id}`}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] px-4 py-2.5 text-sm font-semibold text-white transition-colors"
                    >
                      {past.length > 0 ? "Retake Practice" : "Start Practice"}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Free Practice Attempt History */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Free Practice History
            </h2>
            {mockAttempts.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                You haven’t submitted any free practice tests yet.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834]">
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
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {mockAttempts.map((att) => (
                      <tr key={att.id}>
                        <td className="px-5 py-3 font-medium text-slate-900 dark:text-white">
                          {att.testTitle}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                          {att.track}
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-slate-900 dark:text-white tabular-nums">
                          {att.score}/{att.totalMarks}
                        </td>
                        <td className="px-4 py-3 text-right text-xs tabular-nums">
                          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                            {att.correctCount}
                          </span>{" "}
                          /{" "}
                          <span className="text-red-500 font-semibold">
                            {att.wrongCount}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right text-xs text-slate-500 tabular-nums">
                          {att.timeTakenSeconds}s
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
