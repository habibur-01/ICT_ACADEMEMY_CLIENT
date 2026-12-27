import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { getTestById } from "../../data/catalog";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../api/client";
import { fetchCustomQuestions, submitTestAttempt } from "../../services/lmsService";

export function TestRunnerPage() {
  const { testId } = useParams();
  const { user } = useAuth();
  const isDbExam = String(testId || "").startsWith("db-");
  const dbExamId = isDbExam ? String(testId).slice(3) : null;
  const mockTest = !isDbExam && testId ? getTestById(testId) : undefined;

  const [examMeta, setExamMeta] = useState(mockTest || null);
  const [questions, setQuestions] = useState(mockTest?.questions ?? []);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(
    (mockTest?.durationMinutes ?? 10) * 60,
  );
  const [loading, setLoading] = useState(isDbExam);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [dbResult, setDbResult] = useState(null);

  useEffect(() => {
    let active = true;
    setAnswers({});
    setSubmitted(false);
    setSaveError(null);
    setDbResult(null);

    if (isDbExam && dbExamId) {
      setLoading(true);
      api
        .get(`/api/student/exams/${dbExamId}`)
        .then((res) => {
          if (!active) return;
          const data = res.data?.data ?? res.data;
          setExamMeta(data);
          setQuestions(Array.isArray(data?.questions) ? data.questions : []);
          setSecondsLeft(Number(data?.duration || 30) * 60);
        })
        .catch((err) => {
          if (!active) return;
          setExamMeta(null);
          setSaveError(err?.response?.data?.message || "Exam not found.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      return () => {
        active = false;
      };
    }

    if (mockTest) {
      setExamMeta(mockTest);
      setQuestions(mockTest.questions);
      setSecondsLeft(mockTest.durationMinutes * 60);
      fetchCustomQuestions(mockTest.id)
        .then((custom) => {
          if (active && custom.length > 0) {
            const mapped = custom.map((c) => ({
              id: c.id,
              question: c.question,
              options: c.options,
              correctIndex: c.correctIndex,
              explanation: c.explanation,
            }));
            setQuestions([...mockTest.questions, ...mapped]);
          }
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [testId, isDbExam, dbExamId, mockTest]);

  const handleSubmit = useCallback(async () => {
    if (!examMeta || submitted || submitting) return;
    setSubmitting(true);
    setSaveError(null);

    if (isDbExam && dbExamId) {
      try {
        const res = await api.post(`/api/student/exams/${dbExamId}/submit`, {
          answers,
        });
        const result = res.data?.data ?? res.data;
        setDbResult(result);
        setSubmitted(true);
      } catch (err) {
        setSaveError(
          err?.response?.data?.message || "Failed to submit exam. Please try again.",
        );
      } finally {
        setSubmitting(false);
      }
      return;
    }

    let correct = 0;
    let wrong = 0;
    for (const q of questions) {
      if (answers[q.id] === undefined) continue;
      if (answers[q.id] === q.correctIndex) correct++;
      else wrong++;
    }
    const timeTaken = Math.max(1, (mockTest?.durationMinutes || 10) * 60 - secondsLeft);
    setSubmitted(true);
    if (user && mockTest) {
      try {
        await submitTestAttempt({
          studentId: user.uid,
          testId: mockTest.id,
          testTitle: mockTest.title,
          track: mockTest.track,
          score: correct,
          totalMarks: questions.length,
          correctCount: correct,
          wrongCount: wrong,
          timeTakenSeconds: timeTaken,
        });
      } catch {
        setSaveError(
          "Your score was calculated below, though saving to history failed.",
        );
      }
    }
    setSubmitting(false);
  }, [
    examMeta,
    submitted,
    submitting,
    isDbExam,
    dbExamId,
    answers,
    questions,
    mockTest,
    secondsLeft,
    user,
  ]);

  useEffect(() => {
    if (submitted || loading || !examMeta) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          void handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [submitted, loading, examMeta, handleSubmit]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#EE3B2B]" />
        Loading exam…
      </div>
    );
  }

  if (!examMeta) {
    return (
      <div className="py-16 text-center">
        <p className="text-lg font-bold text-slate-900 dark:text-white">
          {saveError || "Exam not found"}
        </p>
        <Link
          to="/student/tests"
          className="mt-4 inline-block text-sm font-semibold text-[#EE3B2B]"
        >
          ← Back to Exams
        </Link>
      </div>
    );
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");
  const answeredCount = Object.keys(answers).filter(
    (k) => answers[k] !== undefined && answers[k] !== "",
  ).length;

  const isWrittenExam = isDbExam && examMeta.type === "written";
  const solutionMap = dbResult?.solution || {};

  const correctCount = isDbExam
    ? questions.filter((q) => answers[q.id] === solutionMap[q.id]).length
    : questions.filter((q) => answers[q.id] === q.correctIndex).length;

  const trackLabel = isDbExam
    ? `${examMeta.course?.title || "Course"}${examMeta.batch?.name ? ` · ${examMeta.batch.name}` : ""}`
    : examMeta.track;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
        <div>
          <Link
            to="/student/tests"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#EE3B2B] mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Exams
          </Link>
          <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {examMeta.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {answeredCount}/{questions.length} answered · {trackLabel}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-bold tabular-nums ${
              secondsLeft < 60 && !submitted
                ? "bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400"
                : "bg-slate-100 dark:bg-[#182246] text-slate-900 dark:text-white"
            }`}
          >
            <Clock className="h-4 w-4" />
            {mins}:{secs}
          </div>

          {!submitted ? (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Submit Exam"
              )}
            </button>
          ) : (
            <button
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
                setDbResult(null);
                setSecondsLeft(
                  Number(examMeta.duration || examMeta.durationMinutes || 10) * 60,
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retake
            </button>
          )}
        </div>
      </div>

      {/* Result Banner */}
      {submitted && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/30 p-5">
          {isWrittenExam ? (
            <>
              <p className="text-base font-extrabold text-emerald-800 dark:text-emerald-200">
                Written exam submitted!
              </p>
              <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">
                Your answers have been sent to your instructor for evaluation. You can track your score on the Exams page once evaluated.
              </p>
            </>
          ) : (
            <>
              <p className="text-base font-extrabold text-emerald-800 dark:text-emerald-200">
                Score:{" "}
                {isDbExam
                  ? `${dbResult?.attempt?.total_score ?? correctCount} / ${dbResult?.attempt?.total_marks ?? questions.length}`
                  : `${correctCount} / ${questions.length} (${Math.round((correctCount / Math.max(1, questions.length)) * 100)}%)`}
              </p>
              <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">
                Correct: {correctCount} · Unanswered: {questions.length - answeredCount}
              </p>
            </>
          )}
          {saveError && (
            <p className="mt-2 text-xs text-red-600 dark:text-red-400">
              {saveError}
            </p>
          )}
        </div>
      )}

      {/* Questions */}
      <div className="space-y-4">
        {questions.map((q, idx) => {
          const picked = answers[q.id];
          const correctIndex = isDbExam ? solutionMap[q.id] : q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-6"
            >
              <p className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
                <span className="text-[#EE3B2B] mr-2 tabular-nums">
                  {idx + 1}.
                </span>
                {q.question}
                {q.marks ? (
                  <span className="ml-2 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                    ({q.marks}m)
                  </span>
                ) : null}
              </p>

              {q.attachment_data && (
                <div className="mt-3 space-y-2">
                  {q.attachment_data.startsWith("data:image/") && (
                    <img
                      src={q.attachment_data}
                      alt={q.attachment_name || "Question attachment"}
                      className="max-h-72 rounded-xl border border-slate-200 dark:border-slate-700 object-contain"
                    />
                  )}
                  <a
                    href={q.attachment_data}
                    download={q.attachment_name || `question-${q.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-slate-50 dark:hover:bg-[#182246]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {q.attachment_name || "Download Question File"}
                  </a>
                </div>
              )}

              {Array.isArray(q.options) ? (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const isPicked = picked === optIdx;
                    const isCorrect = correctIndex === optIdx;
                    let style =
                      "border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#182246]/50 text-slate-800 dark:text-slate-200 hover:border-slate-400";
                    if (submitted) {
                      if (isCorrect) {
                        style =
                          "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold";
                      } else if (isPicked && !isCorrect) {
                        style =
                          "border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200";
                      }
                    } else if (isPicked) {
                      style =
                        "border-[#EE3B2B] bg-[#EE3B2B]/10 text-slate-900 dark:text-white font-semibold";
                    }
                    return (
                      <button
                        key={`${q.id}-${optIdx}`}
                        type="button"
                        disabled={submitted}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [q.id]: optIdx,
                          }))
                        }
                        className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${style}`}
                      >
                        <span>{opt}</span>
                        {submitted && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        )}
                        {submitted && isPicked && !isCorrect && (
                          <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-4">
                  <textarea
                    rows={4}
                    disabled={submitted}
                    value={answers[q.id] || ""}
                    onChange={(e) =>
                      setAnswers((prev) => ({
                        ...prev,
                        [q.id]: e.target.value,
                      }))
                    }
                    placeholder="Write your answer here..."
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#182246] px-4 py-3 text-sm text-slate-900 dark:text-white focus:border-indigo-500 focus:outline-none disabled:opacity-70"
                  />
                </div>
              )}

              {submitted && q.explanation && (
                <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#182246] rounded-lg px-3 py-2">
                  <strong className="text-slate-900 dark:text-white">
                    Explanation:
                  </strong>{" "}
                  {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
