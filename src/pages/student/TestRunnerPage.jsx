import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { getTestById } from "../../data/catalog";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../api/client";
import { fetchCustomQuestions, submitTestAttempt } from "../../services/lmsService";
import { errorToast } from "../../utils/alert";

function readProctorState(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return { warnings: 0, terminated: false, reason: "", at: null };
    const parsed = JSON.parse(raw);
    return {
      warnings: Number(parsed?.warnings) || 0,
      terminated: Boolean(parsed?.terminated),
      reason: String(parsed?.reason || ""),
      at: parsed?.at || null,
    };
  } catch {
    return { warnings: 0, terminated: false, reason: "", at: null };
  }
}

function writeProctorState(storageKey, next) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

export function TestRunnerPage() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isDbExam = String(testId || "").startsWith("db-");
  const dbExamId = isDbExam ? String(testId).slice(3) : null;
  const mockTest = !isDbExam && testId ? getTestById(testId) : undefined;

  const proctorKey = `exam_proctor_v1:${user?.id || user?.uid || "guest"}:${testId}`;

  const [examMeta, setExamMeta] = useState(mockTest || null);
  const [questions, setQuestions] = useState(mockTest?.questions ?? []);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(
    (mockTest?.durationMinutes ?? 10) * 60,
  );
  const [loading, setLoading] = useState(isDbExam);
  const [examStarted, setExamStarted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [dbResult, setDbResult] = useState(null);

  const [proctorState, setProctorState] = useState(() => readProctorState(proctorKey));
  const [warningModalOpen, setWarningModalOpen] = useState(false);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = useState(false);
  const lastViolationAtRef = useRef(0);

  useEffect(() => {
    setProctorState(readProctorState(proctorKey));
  }, [proctorKey]);

  useEffect(() => {
    let active = true;
    setAnswers({});
    setExamStarted(false);
    setSubmitted(false);
    setSaveError(null);
    setDbResult(null);
    setWarningModalOpen(false);

    if (isDbExam && dbExamId) {
      setLoading(true);
      api
        .get(`/api/student/exams/${dbExamId}`)
        .then((res) => {
          if (!active) return;
          const data = res.data?.data ?? res.data;
          setExamMeta(data);
          setQuestions(Array.isArray(data?.questions) ? data.questions : []);
          const initialSecs =
            typeof data?.remaining_seconds === "number" && data.remaining_seconds > 0
              ? data.remaining_seconds
              : Number(data?.duration || 30) * 60;
          setSecondsLeft(initialSecs);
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
    if (!examMeta || submitted || submitting || proctorState.terminated) return;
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
    proctorState.terminated,
    isDbExam,
    dbExamId,
    answers,
    questions,
    mockTest,
    secondsLeft,
    user,
  ]);

  const triggerFraudTermination = useCallback(
    async (reason) => {
      const next = {
        warnings: 2,
        terminated: true,
        reason,
        at: new Date().toISOString(),
      };
      writeProctorState(proctorKey, next);
      setProctorState(next);
      setWarningModalOpen(false);
      errorToast("Exam terminated due to repeated focus/tab violation. Fraud report logged.");

      if (isDbExam && dbExamId) {
        try {
          await api.post(`/api/student/exams/${dbExamId}/submit`, {
            answers: {},
            fraud_terminated: true,
          });
        } catch {
          // still keep local terminated lock
        }
      }
    },
    [proctorKey, isDbExam, dbExamId],
  );

  // Timer only runs after student confirms start modal and while active
  useEffect(() => {
    if (!examStarted || submitted || proctorState.terminated || loading || !examMeta) {
      return;
    }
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
  }, [examStarted, submitted, proctorState.terminated, loading, examMeta, handleSubmit]);

  // Proctoring: detect tab switch or window focus loss once exam is active
  useEffect(() => {
    if (!examStarted || submitted || proctorState.terminated || loading || !examMeta) {
      return;
    }

    const recordViolation = (reason) => {
      const now = Date.now();
      if (now - lastViolationAtRef.current < 1200) return;
      lastViolationAtRef.current = now;

      const current = readProctorState(proctorKey);
      if (current.terminated) return;

      if (current.warnings < 1) {
        const next = {
          warnings: 1,
          terminated: false,
          reason,
          at: new Date().toISOString(),
        };
        writeProctorState(proctorKey, next);
        setProctorState(next);
        setWarningModalOpen(true);
        errorToast("Warning 1/1: Do not leave the exam tab or focus!");
      } else {
        void triggerFraudTermination(reason);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        recordViolation("Switched browser tab or minimized window during active exam.");
      }
    };

    const onWindowBlur = () => {
      recordViolation("Window focus lost (attempted to open another app or tab).");
    };

    const onKeyDown = (e) => {
      const key = e.key?.toLowerCase();
      if (
        e.key === "F12" ||
        ((e.ctrlKey || e.metaKey) && ["c", "v", "x", "u", "s", "p"].includes(key))
      ) {
        e.preventDefault();
      }
    };

    const onBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onWindowBlur);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("beforeunload", onBeforeUnload);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onWindowBlur);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, [
    examStarted,
    submitted,
    proctorState.terminated,
    loading,
    examMeta,
    proctorKey,
    triggerFraudTermination,
  ]);

  const handleStartExam = () => {
    setExamStarted(true);
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {
      // fullscreen optional
    }
  };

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

  // Already Attempted: Read-only Submission Review
  if (isDbExam && examMeta.already_attempted) {
    const attempt = examMeta.attempt || {};
    const reviewAnswers = Array.isArray(attempt.answers) ? attempt.answers : [];
    const canReveal = Boolean(examMeta.can_reveal_solutions);

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-500/30 bg-white dark:bg-[#111834] p-6 shadow-sm">
          <div>
            <Link
              to="/student/tests"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#EE3B2B] mb-1.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Exams
            </Link>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {examMeta.title}
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {trackLabel} · Submitted{" "}
              {attempt.submitted_at
                ? new Date(attempt.submitted_at).toLocaleString()
                : ""}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold capitalize ${
                attempt.status === "evaluated"
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {attempt.status || "submitted"}
            </span>
            {attempt.status === "evaluated" && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#182246] px-4 py-2 text-right">
                <p className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                  Score
                </p>
                <p className="text-base font-extrabold text-slate-900 dark:text-white tabular-nums">
                  {attempt.total_score} / {attempt.total_marks}
                </p>
              </div>
            )}
          </div>
        </div>

        {examMeta.type === "mcq" && !canReveal && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-800 dark:text-amber-200">
            Your answers are recorded. Correct answers will be revealed once the exam window ends or results are published.
          </div>
        )}

        {examMeta.type === "written" && attempt.status !== "evaluated" && (
          <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-3 text-xs font-medium text-indigo-800 dark:text-indigo-200">
            Your written answers are pending instructor evaluation. Submitted responses are shown below.
          </div>
        )}

        <div className="space-y-4">
          {reviewAnswers.map((ans, idx) => (
            <div
              key={ans.id || ans.question_id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-6 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
                  <span className="text-[#EE3B2B] mr-2 tabular-nums">
                    {idx + 1}.
                  </span>
                  {ans.question}
                </p>
                <span className="shrink-0 rounded-lg bg-slate-100 dark:bg-[#182246] px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                  {attempt.status === "evaluated"
                    ? `${ans.marks_awarded} / ${ans.marks}m`
                    : `${ans.marks}m`}
                </span>
              </div>

              {ans.attachment_data && (
                <a
                  href={ans.attachment_data}
                  download={ans.attachment_name || `question-${ans.question_id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300"
                >
                  <Download className="h-3.5 w-3.5" />
                  {ans.attachment_name || "Download Question File"}
                </a>
              )}

              {Array.isArray(ans.options) ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {ans.options.map((opt, optIdx) => {
                    const isPicked = ans.selected_index === optIdx;
                    const isCorrect = canReveal && ans.correct_index === optIdx;
                    let style =
                      "border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#182246]/50 text-slate-700 dark:text-slate-300";
                    if (canReveal) {
                      if (isCorrect) {
                        style =
                          "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold";
                      } else if (isPicked && !isCorrect) {
                        style =
                          "border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200";
                      }
                    } else if (isPicked) {
                      style =
                        "border-indigo-500 bg-indigo-500/10 text-slate-900 dark:text-white font-semibold";
                    }

                    return (
                      <div
                        key={`${ans.question_id}-${optIdx}`}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-sm ${style}`}
                      >
                        <span>{opt}</span>
                        {canReveal && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        )}
                        {canReveal && isPicked && !isCorrect && (
                          <XCircle className="h-4 w-4 text-red-500 shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2 pt-1">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#182246] p-4 text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
                      Your Submitted Answer
                    </p>
                    {ans.written_answer || (
                      <span className="italic text-slate-400">
                        No answer submitted
                      </span>
                    )}
                  </div>
                  {ans.feedback && (
                    <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-xs text-indigo-800 dark:text-indigo-200">
                      <strong>Instructor Feedback:</strong> {ans.feedback}
                    </div>
                  )}
                  {ans.sample_answer && (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-200">
                      <strong>Sample Answer:</strong> {ans.sample_answer}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isDbExam && examMeta.schedule_status === "locked_prerequisite") {
    const prereq = examMeta.prerequisite_module || {};
    return (
      <div className="max-w-xl mx-auto py-10">
        <div className="rounded-2xl border border-amber-500/30 bg-white dark:bg-[#111834] p-7 shadow-sm text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-600">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <span className="inline-block rounded-full bg-amber-500/10 border border-amber-500/30 px-3 py-1 text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">
            Chapter Completion Required
          </span>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Exam Locked
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            You must complete all lessons in{" "}
            <strong>{prereq.title || "the required chapter"}</strong> (
            {prereq.completed_lessons ?? 0} / {prereq.total_lessons ?? 0} completed)
            before starting <strong>{examMeta.title}</strong>.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              to={`/student/courses/${examMeta.course_id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Go to Course
            </Link>
            <Link
              to="/student/tests"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Exams
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isDbExam && (examMeta.schedule_status === "upcoming" || examMeta.schedule_status === "ended")) {
    const isUpcoming = examMeta.schedule_status === "upcoming";
    return (
      <div className="max-w-xl mx-auto py-10">
        <div className="rounded-2xl border border-amber-500/30 bg-white dark:bg-[#111834] p-7 shadow-sm text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-600">
            <Clock className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            {isUpcoming ? "Exam Not Started Yet" : "Exam Window Ended"}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {isUpcoming
              ? `This scheduled exam opens at ${new Date(examMeta.starts_at).toLocaleString()}.`
              : `The submission window for ${examMeta.title} ended at ${new Date(examMeta.ends_at).toLocaleString()}.`}
          </p>
          <Link
            to="/student/tests"
            className="inline-flex items-center gap-2 rounded-xl bg-[#EE3B2B] hover:bg-[#D62F20] px-5 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Exams
          </Link>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-10">
        <div className="rounded-2xl border border-indigo-500/30 bg-white dark:bg-[#111834] p-7 shadow-sm text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">
            <Clock className="h-7 w-7" />
          </div>
          <span className="inline-block rounded-full bg-indigo-500/10 border border-indigo-500/30 px-3 py-1 text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
            Upcoming Exam
          </span>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Questions Are Being Prepared
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <strong>{examMeta.title}</strong> does not have any published questions yet. Your instructor is preparing the question set—please check back shortly.
          </p>
          <Link
            to="/student/tests"
            className="inline-flex items-center gap-2 rounded-xl bg-[#EE3B2B] hover:bg-[#D62F20] px-5 py-2.5 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Exams
          </Link>
        </div>
      </div>
    );
  }

  // Fraud Termination Screen
  if (proctorState.terminated) {
    return (
      <div className="max-w-xl mx-auto py-10">
        <div className="rounded-2xl border border-rose-500/40 bg-white dark:bg-[#111834] p-7 shadow-xl text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/15 text-rose-600">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <span className="inline-block rounded-full bg-rose-500/10 border border-rose-500/30 px-3 py-1 text-xs font-bold text-rose-600">
            FRAUD / CHEATING REPORT FILED
          </span>
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            Exam Terminated
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Your exam session for <strong>{examMeta.title}</strong> was terminated
            after repeated tab switching or leaving the exam window. Your attempt has
            been locked with <strong>0 marks</strong>.
          </p>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#182246] p-4 text-left text-xs space-y-1.5">
            <p className="text-slate-600 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-white">Violation Reason:</strong>{" "}
              {proctorState.reason || "Multiple tab/focus switches detected."}
            </p>
            <p className="text-slate-600 dark:text-slate-300">
              <strong className="text-slate-900 dark:text-white">Warnings Recorded:</strong>{" "}
              {proctorState.warnings} / 2 (Max limit exceeded)
            </p>
            {proctorState.at && (
              <p className="text-slate-600 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Reported At:</strong>{" "}
                {new Date(proctorState.at).toLocaleString()}
              </p>
            )}
          </div>

          <div className="pt-2">
            <Link
              to="/student/tests"
              className="inline-flex items-center gap-2 rounded-xl bg-[#EE3B2B] hover:bg-[#D62F20] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Exams
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="max-w-4xl mx-auto space-y-6 select-none"
      onCopy={(e) => examStarted && !submitted && e.preventDefault()}
      onCut={(e) => examStarted && !submitted && e.preventDefault()}
      onPaste={(e) => examStarted && !submitted && e.preventDefault()}
      onContextMenu={(e) => examStarted && !submitted && e.preventDefault()}
    >
      {/* Pre-Exam Warning & Instructions Modal */}
      {!examStarted && !submitted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs" aria-hidden="true" />
          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111834] shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-[#0B1026] via-[#1B2559] to-[#312E81] px-6 py-5 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Proctored Exam Warning
                  </p>
                  <h2 className="text-lg font-extrabold leading-snug">
                    {examMeta.title}
                  </h2>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-4 text-sm text-slate-700 dark:text-slate-200">
              <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#182246] p-3">
                  <p className="text-slate-500 dark:text-slate-400">Duration</p>
                  <p className="mt-0.5 font-bold text-slate-900 dark:text-white">
                    {examMeta.duration || examMeta.durationMinutes || 30} min
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#182246] p-3">
                  <p className="text-slate-500 dark:text-slate-400">Questions</p>
                  <p className="mt-0.5 font-bold text-slate-900 dark:text-white">
                    {questions.length}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#182246] p-3">
                  <p className="text-slate-500 dark:text-slate-400">Strikes Allowed</p>
                  <p className="mt-0.5 font-bold text-rose-600">1 Warning</p>
                </div>
              </div>

              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 space-y-2 text-xs leading-relaxed">
                <p className="font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Strict Anti-Cheat Rules (Read Before Starting):
                </p>
                <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-200">
                  <li>
                    <strong>Do not switch tabs, minimize the browser, or lose page focus</strong>{" "}
                    (e.g., opening ChatGPT, Google, or any other window).
                  </li>
                  <li>
                    <strong>1st Violation:</strong> You will receive <strong>1 final warning</strong>{" "}
                    (saved in browser storage).
                  </li>
                  <li>
                    <strong>2nd Violation:</strong> Your exam will be{" "}
                    <strong>immediately terminated</strong> with a{" "}
                    <strong>Fraud Report</strong> and <strong>0 marks</strong>.
                  </li>
                  <li>
                    Copy, paste, and right-click are disabled during the active exam.
                  </li>
                </ul>
              </div>

              {proctorState.warnings > 0 && (
                <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-600">
                  Notice: You already have {proctorState.warnings}/1 warning recorded for this exam. Any next focus loss will terminate the exam immediately.
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d1329] px-6 py-4">
              <Link
                to="/student/tests"
                className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#182246]"
              >
                Cancel
              </Link>
              <button
                type="button"
                onClick={handleStartExam}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#EE3B2B] hover:bg-[#D62F20] px-5 py-2 text-xs font-bold text-white shadow-sm"
              >
                <ShieldCheck className="h-4 w-4" />
                I Understand & Start Exam
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Strike 1 Warning Modal */}
      {warningModalOpen && !proctorState.terminated && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/70" aria-hidden="true" />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-amber-500/40 bg-white dark:bg-[#111834] p-6 shadow-2xl space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Final Warning (1 / 1)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Focus loss or tab switching was detected ({proctorState.reason}).{" "}
              <strong>
                This is your only warning. If you leave this tab or switch windows
                again, your exam will be terminated immediately and a fraud report
                will be submitted.
              </strong>
            </p>
            <button
              type="button"
              onClick={() => setWarningModalOpen(false)}
              className="w-full rounded-xl bg-amber-600 hover:bg-amber-700 py-2.5 text-xs font-bold text-white"
            >
              Return to Exam
            </button>
          </div>
        </div>
      )}

      {/* Leave & Auto-Submit Confirmation Modal */}
      {leaveConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/70" aria-hidden="true" />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-rose-500/40 bg-white dark:bg-[#111834] p-6 shadow-2xl space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/15 text-rose-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Leave & End Exam?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              You have already viewed the exam questions. Leaving now will{" "}
              <strong>automatically submit your current answers and end this exam</strong>.
              {isDbExam ? " You will not be able to retake it." : ""}
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setLeaveConfirmOpen(false)}
                className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                Continue Exam
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={async () => {
                  setLeaveConfirmOpen(false);
                  await handleSubmit();
                  navigate("/student/tests");
                }}
                className="flex-1 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 py-2.5 text-xs font-bold text-white"
              >
                Submit & Leave
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5">
        <div>
          {examStarted && !submitted ? (
            <button
              type="button"
              onClick={() => setLeaveConfirmOpen(true)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#EE3B2B] mb-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Exams
            </button>
          ) : (
            <Link
              to="/student/tests"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#EE3B2B] mb-1"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Exams
            </Link>
          )}
          <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
            {examMeta.title}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              {answeredCount}/{questions.length} answered · {trackLabel}
            </span>
            {examStarted && !submitted && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  proctorState.warnings > 0
                    ? "bg-amber-500/15 text-amber-600"
                    : "bg-emerald-500/15 text-emerald-600"
                }`}
              >
                <ShieldCheck className="h-3 w-3" />
                {proctorState.warnings > 0
                  ? "Warning 1/1 Used — Stay on Tab"
                  : "Proctored Mode Active"}
              </span>
            )}
          </div>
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
              disabled={submitting || !examStarted}
              className="rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Submit Exam"
              )}
            </button>
          ) : !isDbExam ? (
            <button
              onClick={() => {
                setAnswers({});
                setSubmitted(false);
                setDbResult(null);
                setExamStarted(false);
                setSecondsLeft(
                  Number(examMeta.duration || examMeta.durationMinutes || 10) * 60,
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retake
            </button>
          ) : null}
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

      {/* Questions (blurred until exam starts) */}
      <div className={`space-y-4 ${!examStarted && !submitted ? "blur-sm pointer-events-none" : ""}`}>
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
                        disabled={submitted || !examStarted}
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
                    disabled={submitted || !examStarted}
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
