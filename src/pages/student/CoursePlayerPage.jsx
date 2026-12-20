import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Circle, FileText, Loader2, MessageSquare, PlayCircle, Video } from "lucide-react";
import { getCourseById } from "../../data/catalog";
import { CourseExtras } from "../../components/CourseExtras";
import { useAuth } from "../../context/AuthContext";
import { enrollStudentInCourse, fetchLessonProgress, fetchMyEnrollments, toggleLessonCompletion } from "../../services/lmsService";
export function CoursePlayerPage() {
  const { courseId } = useParams();
  const { user, authReady } = useAuth();
  const course = courseId ? getCourseById(courseId) : undefined;
  const [activeLessonId, setActiveLessonId] = useState(course?.lessons[0]?.id ?? "");
  const [completedIds, setCompletedIds] = useState(new Set());
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingLessonId, setSavingLessonId] = useState(null);
  useEffect(() => {
    if (!course) return;
    setActiveLessonId(course.lessons[0]?.id ?? "");
  }, [course]);
  useEffect(() => {
    if (!authReady || !user || !course) return;
    let active = true;
    setLoading(true);
    Promise.all([fetchLessonProgress(user.uid, course.id), fetchMyEnrollments(user.uid)]).then(([progressList, enrollments]) => {
      if (!active) return;
      setCompletedIds(new Set(progressList.filter((p) => p.completed).map((p) => p.lessonId)));
      setIsEnrolled(enrollments.some((e) => e.courseId === course.id));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [
    authReady,
    user,
    course
  ]);
  if (!course) {
    return <div className="py-16 text-center">
      <p className="text-lg font-bold text-[var(--tx)]">Course not found</p>
      <Link to="/student/courses" className="mt-4 inline-block text-sm font-semibold text-[var(--pr)]">
        ← Back to My Courses
      </Link>
    </div>;
  }
  const activeLesson = course.lessons.find((l) => l.id === activeLessonId) ?? course.lessons[0];
  const isCompleted = completedIds.has(activeLesson.id);
  const progressPercent = Math.round(completedIds.size / Math.max(1, course.lessons.length) * 100);
  const handleToggleComplete = async (lessonId) => {
    if (!user) return;
    const nextState = !completedIds.has(lessonId);
    setSavingLessonId(lessonId);
    try {
      await toggleLessonCompletion(user.uid, course.id, lessonId, nextState, course.lessons.length, completedIds.size, isEnrolled);
      setCompletedIds((prev) => {
        const next = new Set(prev);
        if (nextState) next.add(lessonId);
        else next.delete(lessonId);
        return next;
      });
    } finally {
      setSavingLessonId(null);
    }
  };
  const handleEnrollHere = async () => {
    if (!user) return;
    setSavingLessonId("enroll");
    try {
      await enrollStudentInCourse(user.uid, course);
      setIsEnrolled(true);
    } finally {
      setSavingLessonId(null);
    }
  };
  const LessonIcon = activeLesson.type === "live" ? Video : activeLesson.type === "note" ? FileText : PlayCircle;
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <Link to="/student/courses" className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--mu)] hover:text-[var(--pr)] mb-1">
          <ArrowLeft className="h-3.5 w-3.5" />
          My Courses
        </Link>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--tx)]">
          {course.title}
        </h1>
      </div>
      <div className="text-right">
        <p className="text-xs text-[var(--mu)] tabular-nums">
          {completedIds.size} of {course.lessons.length} lessons completed ({progressPercent}%)
        </p>
        <div className="mt-1.5 h-2 w-48 rounded-full bg-[var(--bd)] overflow-hidden ml-auto">
          <div className="h-full rounded-full bg-[var(--ok)] transition-all" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>
    </div>

    {!isEnrolled && !loading && <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-amber-900 dark:text-amber-200">
        You are previewing this batch. Enroll to save official course progress and invoice
        records.
      </p>
      <button onClick={handleEnrollHere} disabled={savingLessonId === "enroll"} className="rounded-lg bg-[var(--pr)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
        {savingLessonId === "enroll" ? "Enrolling…" : course.price === 0 ? "Enroll Free" : "Enroll Now (Pending Payment)"}
      </button>
    </div>}

    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      {/* Left: Interactive Lesson Stage */}
      <div className="lg:col-span-2 space-y-5">
        <div className={`rounded-2xl ${course.gradientClass} p-6 sm:p-10 text-white min-h-[260px] flex flex-col justify-between`}>
          <div className="flex items-center justify-between text-xs text-white/85">
            <span className="inline-flex items-center gap-1.5 font-medium capitalize">
              <LessonIcon className="h-4 w-4" />
              {activeLesson.type} Lesson
            </span>
            <span className="tabular-nums">{activeLesson.durationMinutes} min</span>
          </div>

          <div className="py-6">
            <p className="text-xs text-white/80">{activeLesson.chapter}</p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold leading-tight">
              {activeLesson.title}
            </h2>
            <p className="mt-3 max-w-2xl text-sm text-white/90 leading-relaxed">
              {activeLesson.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button onClick={() => handleToggleComplete(activeLesson.id)} disabled={savingLessonId === activeLesson.id} className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${isCompleted ? "bg-emerald-500 hover:bg-emerald-600 text-white" : "bg-white text-slate-900 hover:bg-slate-100"}`}>
              {savingLessonId === activeLesson.id ? <Loader2 className="h-4 w-4 animate-spin" /> : isCompleted ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
              {isCompleted ? "Completed" : "Mark Lesson Complete"}
            </button>

            <Link to={`/student/doubts?course=${course.id}&chapter=${encodeURIComponent(activeLesson.chapter)}`} className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 hover:bg-white/20 px-4 py-2.5 text-sm font-semibold text-white transition-colors">
              <MessageSquare className="h-4 w-4" />
              Ask a Doubt
            </Link>
          </div>
        </div>

        {/* Study Notes & Key Points */}
        <div className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 space-y-4">
          <h3 className="text-base font-bold text-[var(--tx)]">
            Key Exam Takeaways
          </h3>
          <ul className="space-y-2.5">
            {activeLesson.keyPoints.map((pt) => <li key={pt} className="flex items-start gap-2.5 text-sm text-[var(--tx)]">
              <CheckCircle2 className="h-4 w-4 text-[var(--ok)] mt-0.5 shrink-0" />
              <span>{pt}</span>
            </li>)}
          </ul>

          {activeLesson.codeSnippet && <div className="pt-2">
            <p className="text-xs font-semibold text-[var(--mu)] mb-2">
              Code / Formula Reference
            </p>
            <pre className="overflow-x-auto rounded-xl bg-[var(--hd)] p-4 text-xs font-mono text-emerald-300 leading-relaxed">
              <code>{activeLesson.codeSnippet}</code>
            </pre>
          </div>}
        </div>

        {/* Course-Wise Tutorials & Resources */}
        <CourseExtras courseId={course.id} />
      </div>

      {/* Right: Chapter Checklist Sidebar */}
      <aside className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--bd)]">
          <h3 className="text-sm font-bold text-[var(--tx)]">
            Course Curriculum
          </h3>
          <p className="text-xs text-[var(--mu)] mt-0.5">
            Click any module to study or update completion.
          </p>
        </div>
        <div className="divide-y divide-[var(--bd)]">
          {course.lessons.map((lesson, idx) => {
            const selected = lesson.id === activeLesson.id;
            const done = completedIds.has(lesson.id);
            return <button key={lesson.id} onClick={() => setActiveLessonId(lesson.id)} className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors ${selected ? "bg-[var(--pr)]/10" : "hover:bg-[var(--bg)]"}`}>
              {done ? <CheckCircle2 className="h-4 w-4 text-[var(--ok)] mt-0.5 shrink-0" /> : <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-[var(--bd)] text-[10px] font-bold text-[var(--mu)] tabular-nums">
                {idx + 1}
              </span>}
              <div className="min-w-0 flex-1">
                <p className={`text-xs font-semibold leading-snug ${selected ? "text-[var(--pr)]" : "text-[var(--tx)]"}`}>
                  {lesson.title}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--mu)] tabular-nums">
                  {lesson.type} · {lesson.durationMinutes} min
                </p>
              </div>
            </button>;
          })}
        </div>
      </aside>
    </div>
  </div>;
}
