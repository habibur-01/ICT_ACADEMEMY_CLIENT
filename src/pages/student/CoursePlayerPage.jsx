import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderOpen,
  Loader2,
  Lock,
  PlayCircle,
  Video,
} from "lucide-react";
import { useCourses } from "../../hooks/useCourses";
import {
  getStudentCourseModules,
  getStudentLiveClasses,
} from "../../services/lmsService";
import { certificateService } from "../../server/certificate/certificateService";
import { api } from "../../api/client";
import { errorToast, successToast } from "../../utils/alert";

function getLiveJoinState(item, nowMs) {
  const startMs = new Date(item.starts_at).getTime();
  const durationMin = Number(item.duration || 60);
  const openMs = startMs - 10 * 60 * 1000;
  const endMs = startMs + durationMin * 60 * 1000;
  if (item.status === "live") {
    return { isJoinable: true, isEnded: false, label: "Join Live Now" };
  }
  if (item.status === "completed" || nowMs > endMs) {
    return { isJoinable: false, isEnded: true, label: "Class Ended" };
  }
  if (item.status === "scheduled" && nowMs >= openMs && nowMs <= endMs) {
    return { isJoinable: true, isEnded: false, label: "Join Class" };
  }
  const timeText = new Date(item.starts_at).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  return { isJoinable: false, isEnded: false, label: `Starts at ${timeText}` };
}

function mediaSource(value) {
  const raw = String(value || "").trim();
  if (!raw) return null;
  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (!["https:", "http:"].includes(url.protocol)) return null;

  const youtubeId = url.hostname.includes("youtu.be")
    ? url.pathname.split("/").filter(Boolean)[0]
    : url.searchParams.get("v") ||
      url.pathname.match(/\/(?:embed|shorts)\/([^/?]+)/)?.[1];
  if (youtubeId && /youtube\.com$|youtu\.be$/.test(url.hostname)) {
    return {
      kind: "embed",
      src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}`,
    };
  }
  if (url.hostname === "drive.google.com") {
    const driveId = url.pathname.match(/\/file\/d\/([^/]+)/)?.[1];
    if (driveId) {
      return {
        kind: "embed",
        src: `https://drive.google.com/file/d/${encodeURIComponent(driveId)}/preview`,
      };
    }
  }
  if (url.hostname.endsWith("vimeo.com")) {
    const vimeoId = url.pathname.split("/").filter(Boolean).pop();
    if (/^\d+$/.test(vimeoId || "")) {
      return {
        kind: "embed",
        src: `https://player.vimeo.com/video/${vimeoId}`,
      };
    }
  }
  if (/\.(mp4|webm|ogg)(?:$|\?)/i.test(url.href)) {
    return { kind: "video", src: url.href };
  }
  return { kind: "embed", src: url.href };
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Schedule to be announced"
    : date.toLocaleString();
}

export function CoursePlayerPage() {
  const { courseId } = useParams();
  const queryClient = useQueryClient();
  const { data: courses = [], isLoading: coursesLoading } = useCourses();
  const course = courses.find((item) => String(item.id) === String(courseId));

  const [modules, setModules] = useState([]);
  const [liveClasses, setLiveClasses] = useState([]);
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [openModules, setOpenModules] = useState({});
  const [completedIds, setCompletedIds] = useState(() => new Set());
  const [completing, setCompleting] = useState(false);
  const [unlockedCert, setUnlockedCert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [joiningId, setJoiningId] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  const handleJoinLiveClass = async (item) => {
    setJoiningId(item.id);
    try {
      const res = await api.post(`/api/live-classes/${item.id}/join`);
      const url = res.data?.data?.zoom_url || item.zoom_url;
      if (url) window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      errorToast(
        err?.response?.data?.message ||
          "This class link is only active during the scheduled class time."
      );
    } finally {
      setJoiningId(null);
    }
  };

  useEffect(() => {
    if (coursesLoading) return;
    if (!course) {
      setLoading(false);
      setError("Course not found.");
      return;
    }
    let active = true;
    setLoading(true);
    setError("");
    const requests = [getStudentCourseModules(course.id)];
    if (["live", "mixed"].includes(course.delivery_mode)) {
      requests.push(getStudentLiveClasses(course.id).catch(() => []));
    }
    Promise.all(requests)
      .then(([courseModules, classes = []]) => {
        if (!active) return;
        const publishedModules = (courseModules || []).map((module) => ({
          ...module,
          lessons: (module.lessons || []).filter(
            (lesson) => lesson.is_published !== false
          ),
        }));
        setModules(publishedModules);
        setLiveClasses(classes);

        const expanded = {};
        publishedModules.forEach((m) => {
          expanded[m.id] = true;
        });
        setOpenModules(expanded);

        const allLessons = publishedModules.flatMap((m) => m.lessons);
        const completedFromServer = new Set(
          allLessons.filter((l) => l.is_completed).map((l) => String(l.id))
        );
        setCompletedIds(completedFromServer);
        const firstPlayable =
          allLessons.find((l) => !l.is_locked && !l.is_completed) ??
          allLessons.find((l) => !l.is_locked) ??
          allLessons[0];
        setActiveLessonId(firstPlayable?.id ?? null);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Course content could not be loaded."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [course?.id, coursesLoading]);

  const lessons = useMemo(
    () =>
      modules.flatMap((module) =>
        (module.lessons || []).map((lesson) => ({
          ...lesson,
          moduleTitle: module.title,
          moduleNumber: module.number ?? module.position,
        }))
      ),
    [modules]
  );

  const activeIndex = lessons.findIndex(
    (lesson) => String(lesson.id) === String(activeLessonId)
  );
  const activeLesson = activeIndex >= 0 ? lessons[activeIndex] : null;
  const prevLesson = activeIndex > 0 ? lessons[activeIndex - 1] : null;
  const nextLesson =
    activeIndex >= 0 && activeIndex < lessons.length - 1
      ? lessons[activeIndex + 1]
      : null;

  const isLessonLocked = (lessonId) => {
    const idx = lessons.findIndex((l) => String(l.id) === String(lessonId));
    if (idx <= 0) return false;
    const prev = lessons[idx - 1];
    return !completedIds.has(String(prev.id));
  };

  const media = mediaSource(activeLesson?.video_url);

  const handleMarkComplete = async () => {
    if (!activeLesson || completing) return;
    setCompleting(true);
    try {
      const result = await certificateService.completeLesson(activeLesson.id);
      setCompletedIds((prev) => new Set(prev).add(String(activeLesson.id)));
      queryClient.invalidateQueries({ queryKey: ["student", "certificates"] });
      const refreshedModules = await getStudentCourseModules(course.id).catch(() => null);
      if (Array.isArray(refreshedModules)) {
        setModules(
          refreshedModules.map((module) => ({
            ...module,
            lessons: (module.lessons || []).filter(
              (lesson) => lesson.is_published !== false
            ),
          }))
        );
      }
      if (result?.certificate) {
        setUnlockedCert(result.certificate);
        successToast("Course completed! Your certificate has been unlocked.");
      } else {
        successToast("Lesson marked as completed");
      }
      if (nextLesson) {
        setActiveLessonId(nextLesson.id);
      }
    } catch (err) {
      errorToast(
        err?.response?.data?.message || "Could not mark lesson as complete."
      );
    } finally {
      setCompleting(false);
    }
  };

  const groupedLiveClasses = useMemo(() => {
    const groups = new Map();
    const sorted = [...liveClasses].sort(
      (a, b) => new Date(a.starts_at) - new Date(b.starts_at)
    );
    for (const item of sorted) {
      const d = new Date(item.starts_at);
      const dateKey = Number.isNaN(d.getTime())
        ? "TBA"
        : d.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
            year: "numeric",
          });
      if (!groups.has(dateKey)) groups.set(dateKey, []);
      groups.get(dateKey).push(item);
    }
    return Array.from(groups.entries());
  }, [liveClasses]);

  if (coursesLoading || loading) {
    return (
      <div className="flex items-center justify-center py-24 text-sm text-[var(--mu)]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[var(--pr)]" />
        Loading course player…
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <p className="font-semibold text-[var(--pr)]">{error}</p>
        <Link
          to="/student/courses"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--ac)]"
        >
          <ArrowLeft size={16} /> Back to My Courses
        </Link>
      </div>
    );
  }

  const isLiveOnly = course.delivery_mode === "live";

  const completedLiveCount = liveClasses.filter(
    (c) => c.status === "completed"
  ).length;
  const upcomingLiveCount = liveClasses.filter(
    (c) => c.status === "scheduled" || c.status === "live"
  ).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            to="/student/courses"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--mu)] hover:text-[var(--pr)]"
          >
            <ArrowLeft size={14} /> Back to My Courses
          </Link>
          <h1 className="text-2xl font-extrabold text-[var(--tx)]">
            {course.title}
          </h1>
          <p className="mt-1 text-sm text-[var(--mu)]">
            {isLiveOnly ? (
              <>
                {liveClasses.length} total classes · {upcomingLiveCount} upcoming ·{" "}
                {completedLiveCount} completed · Live course
              </>
            ) : (
              <>
                {modules.length} modules · {lessons.length} lessons ·{" "}
                {course.delivery_mode === "mixed"
                  ? "Live & recorded course"
                  : "Recorded course"}
              </>
            )}
          </p>
        </div>

        {unlockedCert && (
          <Link
            to="/student/certificates"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            <Award size={16} />
            View Unlocked Certificate
          </Link>
        )}
      </div>

      {isLiveOnly ? (
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <main className="min-w-0 space-y-5">
            {/* Course Cover Banner */}
            <section className="relative overflow-hidden rounded-2xl border border-[var(--bd)] bg-gradient-to-br from-[#0B1026] via-[#1B2559] to-[#312E81] p-6 sm:p-8 text-white shadow-sm">
              {course.image && (
                <img
                  src={course.image}
                  alt={course.title}
                  className="absolute inset-0 h-full w-full object-cover opacity-30"
                />
              )}
              <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wide">
                    <Video size={13} />
                    {(course.level || "ICT").toUpperCase()} · Live Batch
                  </span>
                  <h2 className="mt-3 text-xl sm:text-2xl font-extrabold">
                    {course.title}
                  </h2>
                  {course.teacher && (
                    <p className="mt-1 text-xs text-white/80">
                      Instructor: {course.teacher}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
                    <p className="text-[11px] text-white/75">Total Classes</p>
                    <p className="text-xl font-extrabold tabular-nums">
                      {liveClasses.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
                    <p className="text-[11px] text-white/75">Upcoming</p>
                    <p className="text-xl font-extrabold tabular-nums">
                      {upcomingLiveCount}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Date-wise Class Schedule */}
            <section className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-bold text-[var(--tx)]">
                  <CalendarDays size={18} className="text-[#EE3B2B]" />
                  Date-wise Class Schedule
                </h2>
                <span className="text-xs font-semibold text-[var(--mu)]">
                  {liveClasses.length} classes total
                </span>
              </div>

              {groupedLiveClasses.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[var(--bd)] p-8 text-center text-sm text-[var(--mu)]">
                  No live classes have been scheduled for this batch yet.
                </div>
              ) : (
                <div className="space-y-5">
                  {groupedLiveClasses.map(([dateLabel, items]) => (
                    <div key={dateLabel} className="space-y-2.5">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--mu)]">
                        <CalendarDays size={13} />
                        <span>{dateLabel}</span>
                      </div>
                      <div className="space-y-2.5">
                        {items.map((item) => {
                          const timing = getLiveJoinState(item, nowMs);
                          const timeLabel = new Date(
                            item.starts_at
                          ).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          });
                          return (
                            <article
                              key={item.id}
                              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--bd)] bg-[var(--bg)] p-4"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="font-bold text-sm text-[var(--tx)]">
                                    {item.title}
                                  </p>
                                  {item.batch?.name && (
                                    <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-600 dark:text-indigo-300">
                                      {item.batch.name}
                                    </span>
                                  )}
                                </div>
                                <p className="mt-1 text-xs text-[var(--mu)] tabular-nums">
                                  {timeLabel} · {item.duration} min ·{" "}
                                  <span className="capitalize">{item.status}</span>
                                </p>
                              </div>

                              {timing.isJoinable ? (
                                <button
                                  onClick={() => handleJoinLiveClass(item)}
                                  disabled={joiningId === item.id}
                                  className="inline-flex items-center gap-2 rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] disabled:opacity-60 px-4 py-2 text-xs font-semibold text-white shrink-0"
                                >
                                  {joiningId === item.id ? (
                                    <Loader2 size={14} className="animate-spin" />
                                  ) : (
                                    <Video size={14} />
                                  )}
                                  {timing.label}
                                  <ExternalLink size={13} />
                                </button>
                              ) : (
                                <button
                                  disabled
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-500 cursor-not-allowed shrink-0"
                                >
                                  {timing.label}
                                </button>
                              )}
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </main>

          {/* Live Course Sidebar */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-3">
              <h2 className="font-bold text-[var(--tx)]">Batch Overview</h2>
              <div className="space-y-2 text-xs text-[var(--mu)]">
                <div className="flex justify-between">
                  <span>Total Scheduled Classes</span>
                  <span className="font-bold text-[var(--tx)]">{liveClasses.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Classes / Week</span>
                  <span className="font-bold text-[var(--tx)]">
                    {course.live_classes_per_week || 3}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Completed</span>
                  <span className="font-bold text-emerald-600">{completedLiveCount}</span>
                </div>
              </div>
              <div className="pt-2 flex flex-col gap-2">
                <Link
                  to="/student/attendance"
                  className="inline-flex items-center justify-center rounded-lg border border-[var(--bd)] px-3 py-2 text-xs font-semibold text-[var(--tx)] hover:bg-[var(--bg)]"
                >
                  View My Attendance
                </Link>
                <Link
                  to="/student/discussions"
                  className="inline-flex items-center justify-center rounded-lg border border-[var(--bd)] px-3 py-2 text-xs font-semibold text-[var(--tx)] hover:bg-[var(--bg)]"
                >
                  Open Batch Forum
                </Link>
              </div>
            </div>

            {modules.length > 0 && (
              <div className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5">
                <h2 className="font-bold text-[var(--tx)] mb-2">Class Notes & Resources</h2>
                <p className="text-xs text-[var(--mu)]">
                  {modules.length} modules · {lessons.length} resources available
                </p>
              </div>
            )}
          </aside>
        </div>
      ) : (
        /* Main Grid for Recorded / Mixed */
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_370px]">
        <main className="min-w-0 space-y-5">
          {/* Video / Content Player */}
          <section className="overflow-hidden rounded-2xl border border-[var(--bd)] bg-black shadow-sm">
            {media?.kind === "video" ? (
              <video
                key={media.src}
                className="aspect-video w-full bg-black"
                src={media.src}
                controls
                playsInline
                preload="metadata"
              >
                Your browser does not support HTML video.
              </video>
            ) : media?.kind === "embed" ? (
              <iframe
                key={media.src}
                className="aspect-video w-full bg-black"
                src={media.src}
                title={activeLesson?.title || course.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <div className="flex aspect-video flex-col items-center justify-center gap-3 bg-slate-950 px-6 text-center text-white">
                <FileText className="h-12 w-12 text-indigo-400" />
                <p className="text-base font-bold">
                  {activeLesson
                    ? activeLesson.title
                    : "Select a lesson to begin."}
                </p>
                <p className="max-w-lg text-xs text-white/60">
                  {activeLesson?.content
                    ? "Read the lesson notes and summary below."
                    : "Video or reading notes have not been added to this lesson yet."}
                </p>
              </div>
            )}
          </section>

          {/* Lesson Details & Controls */}
          {activeLesson && (
            <section className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--mu)]">
                  <BookOpen size={14} className="text-[var(--ac)]" />
                  <span className="font-semibold text-[var(--tx)]">
                    {activeLesson.moduleTitle}
                  </span>
                  {activeLesson.number && (
                    <span>· Lesson {activeLesson.number}</span>
                  )}
                  {activeLesson.duration > 0 && (
                    <span>· {activeLesson.duration} min</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleMarkComplete}
                  disabled={
                    completing || completedIds.has(String(activeLesson.id))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                    completedIds.has(String(activeLesson.id))
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60"
                  }`}
                >
                  <CheckCircle2 size={14} />
                  {completedIds.has(String(activeLesson.id))
                    ? "Completed"
                    : completing
                      ? "Saving..."
                      : "Mark as Complete"}
                </button>
              </div>

              <h2 className="text-xl font-bold text-[var(--tx)]">
                {activeLesson.title}
              </h2>

              {activeLesson.content && (
                <div className="rounded-xl border border-[var(--bd)] bg-[var(--bg)]/50 p-4 text-sm leading-relaxed whitespace-pre-wrap text-[var(--tx)]">
                  {activeLesson.content}
                </div>
              )}

              {activeLesson.video_url && !media && (
                <a
                  href={activeLesson.video_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ac)] hover:underline"
                >
                  Open lesson resource <ExternalLink size={14} />
                </a>
              )}

              {/* Prev / Next Navigation */}
              <div className="flex items-center justify-between border-t border-[var(--bd)] pt-4">
                <button
                  type="button"
                  disabled={!prevLesson}
                  onClick={() => prevLesson && setActiveLessonId(prevLesson.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] px-3.5 py-2 text-xs font-semibold text-[var(--tx)] hover:bg-[var(--bg)] disabled:opacity-40"
                >
                  <ChevronLeft size={14} />
                  Previous Lesson
                </button>
                <button
                  type="button"
                  disabled={!nextLesson}
                  onClick={() => {
                    if (!nextLesson) return;
                    if (isLessonLocked(nextLesson.id)) {
                      errorToast("Complete the current lesson first to unlock the next lesson.");
                      return;
                    }
                    setActiveLessonId(nextLesson.id);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] px-3.5 py-2 text-xs font-semibold text-[var(--tx)] hover:bg-[var(--bg)] disabled:opacity-40"
                >
                  Next Lesson
                  <ChevronRight size={14} />
                </button>
              </div>
            </section>
          )}

          {/* Live Classes */}
          {["live", "mixed"].includes(course.delivery_mode) && (
            <section className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 sm:p-6">
              <h2 className="flex items-center gap-2 font-bold text-[var(--tx)]">
                <CalendarDays size={18} /> Live classes
              </h2>
              {liveClasses.length ? (
                <div className="mt-4 space-y-3">
                  {liveClasses.map((item) => (
                    <article
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--bd)] p-4"
                    >
                      <div>
                        <p className="font-semibold text-[var(--tx)]">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs text-[var(--mu)]">
                          {formatDate(item.starts_at)} · {item.duration} minutes
                          · {item.status}
                        </p>
                      </div>
                      {item.status === "scheduled" && (
                        <a
                          href={item.zoom_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg bg-[var(--ac)] px-3 py-2 text-xs font-semibold text-white"
                        >
                          <Video size={14} /> Join Zoom
                        </a>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-[var(--mu)]">
                  No live sessions have been scheduled yet.
                </p>
              )}
            </section>
          )}
        </main>

        {/* Course Curriculum Sidebar */}
        <aside className="overflow-hidden rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-sm">
          <div className="border-b border-[var(--bd)] px-5 py-4">
            <h2 className="font-bold text-[var(--tx)]">Course Content</h2>
            <p className="mt-1 text-xs text-[var(--mu)]">
              {modules.length} modules · {lessons.length} lessons
            </p>
          </div>

          {modules.length ? (
            <div className="max-h-[75vh] divide-y divide-[var(--bd)] overflow-y-auto">
              {modules.map((module) => {
                const isOpen = openModules[module.id] !== false;
                return (
                  <section key={module.id}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenModules((prev) => ({
                          ...prev,
                          [module.id]: !isOpen,
                        }))
                      }
                      className="flex w-full items-center justify-between gap-2 bg-[var(--bg)]/50 px-4 py-3 text-left hover:bg-[var(--bg)]"
                    >
                      <span className="flex items-center gap-2 text-xs font-bold text-[var(--tx)]">
                        <FolderOpen
                          size={15}
                          className="shrink-0 text-emerald-600"
                        />
                        <span>
                          {module.title}
                        </span>
                      </span>
                      <ChevronDown
                        size={15}
                        className={`shrink-0 text-[var(--mu)] transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="divide-y divide-[var(--bd)]/50">
                        {module.lessons?.length ? (
                          module.lessons.map((lesson) => {
                            const isActive =
                              String(lesson.id) === String(activeLessonId);
                            const isDone = completedIds.has(String(lesson.id));
                            const locked = isLessonLocked(lesson.id);
                            return (
                              <button
                                key={lesson.id}
                                type="button"
                                onClick={() => {
                                  if (locked) {
                                    errorToast(
                                      "Complete the previous lesson first to unlock this lesson."
                                    );
                                    return;
                                  }
                                  setActiveLessonId(lesson.id);
                                }}
                                className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors ${
                                  locked
                                    ? "opacity-60 cursor-not-allowed text-[var(--mu)]"
                                    : isActive
                                      ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
                                      : "text-[var(--tx)] hover:bg-[var(--bg)]"
                                }`}
                              >
                                <span className="mt-0.5 shrink-0">
                                  {locked ? (
                                    <Lock size={15} className="text-[var(--mu)]" />
                                  ) : isDone ? (
                                    <CheckCircle2
                                      size={16}
                                      className="text-emerald-600"
                                    />
                                  ) : lesson.video_url ? (
                                    <PlayCircle size={16} />
                                  ) : (
                                    <FileText size={16} />
                                  )}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block text-sm font-semibold">
                                    {lesson.title}
                                  </span>
                                  <span className="mt-0.5 block text-[11px] text-[var(--mu)]">
                                    {lesson.video_url
                                      ? "Video lesson"
                                      : "Reading / PDF"}
                                    {lesson.duration
                                      ? ` · ${lesson.duration} min`
                                      : ""}
                                  </span>
                                </span>
                              </button>
                            );
                          })
                        ) : (
                          <p className="px-4 py-3 text-xs text-[var(--mu)]">
                            No lessons added yet.
                          </p>
                        )}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="px-5 py-10 text-center text-sm text-[var(--mu)]">
              No modules have been added to this course yet.
            </div>
          )}
        </aside>
      </div>
      )}
    </div>
  );
}
