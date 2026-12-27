import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  CalendarDays,
  Folder,
  Layers,
  ListTree,
  Loader2,
  MessagesSquare,
  Radio,
  Search,
  Users,
  Video,
} from "lucide-react";
import { api } from "../../api/client";
import { FormInput } from "../../components/ui";

function deliveryBadge(mode) {
  if (mode === "live") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-red-200">
        <Radio className="h-3 w-3" />
        Live
      </span>
    );
  }
  if (mode === "mixed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-200">
        <Video className="h-3 w-3" />
        Mixed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-400/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-indigo-100">
      <BookOpen className="h-3 w-3" />
      Recorded
    </span>
  );
}

export function TeacherCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modeFilter, setModeFilter] = useState("all");

  useEffect(() => {
    let active = true;
    api
      .get("/api/teacher/courses")
      .then((res) => {
        if (!active) return;
        const list = res.data?.data ?? res.data ?? [];
        setCourses(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (active) setCourses([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const totalStudents = useMemo(
    () => courses.reduce((sum, c) => sum + Number(c.enrollmentCount || 0), 0),
    [courses],
  );

  const visibleCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      const matchesMode =
        modeFilter === "all" || (c.delivery_mode || "recorded") === modeFilter;
      const matchesSearch =
        !q ||
        c.title?.toLowerCase().includes(q) ||
        c.category?.name?.toLowerCase().includes(q) ||
        c.level?.toLowerCase().includes(q);
      return matchesMode && matchesSearch;
    });
  }, [courses, search, modeFilter]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-indigo-500" />
        Loading your assigned courses…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Gradient Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1026] via-[#1B2559] to-[#312E81] p-6 sm:p-8 text-white shadow-sm">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-indigo-400/20 blur-2xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-100">
              <BookOpen className="h-3.5 w-3.5" />
              Assigned Teaching Load
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              My Assigned Courses
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100/85 leading-relaxed">
              Manage lessons, live classes, study materials, and batch discussions for the courses assigned to you by Admin.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-[11px] text-indigo-100/75">Assigned Courses</p>
              <p className="text-xl font-extrabold tabular-nums">
                {courses.length}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-[11px] text-indigo-100/75">Active Students</p>
              <p className="text-xl font-extrabold tabular-nums">
                {totalStudents}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Mode Filter */}
      {courses.length > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-200/70 dark:bg-[#111834] p-1 w-fit">
            {["all", "live", "recorded", "mixed"].map((mode) => (
              <button
                key={mode}
                onClick={() => setModeFilter(mode)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  modeFilter === mode
                    ? "bg-white dark:bg-indigo-600 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <FormInput
            type="search"
            icon={Search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assigned courses..."
            containerClassName="w-full sm:w-72"
          />
        </div>
      )}

      {/* Course Grid */}
      {visibleCourses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-12 text-center">
          <BookOpen className="mx-auto mb-3 h-9 w-9 text-[var(--mu)]" />
          <p className="text-sm font-bold text-[var(--tx)]">
            {courses.length === 0
              ? "No courses assigned to you yet"
              : "No courses match your filter"}
          </p>
          <p className="mt-1 text-xs text-[var(--mu)]">
            {courses.length === 0
              ? "Once an Admin assigns a course to your instructor profile, it will appear here."
              : "Try clearing the search or switching delivery mode filter."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleCourses.map((course) => {
            const isLive = ["live", "mixed"].includes(course.delivery_mode);
            const batchCount = course.batches?.length || 0;
            return (
              <article
                key={course.id}
                className="flex flex-col rounded-2xl border border-[var(--bd)] bg-[var(--cd)] overflow-hidden shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="relative h-32 bg-gradient-to-br from-[#0B1026] via-[#1B2559] to-[#312E81] p-5 flex flex-col justify-between text-white">
                  {course.image && (
                    <img
                      src={course.image}
                      alt={course.title}
                      className="absolute inset-0 h-full w-full object-cover opacity-25"
                    />
                  )}
                  <div className="relative flex items-center justify-between gap-2">
                    <span className="rounded-md bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase">
                      {(course.level || "ICT").toUpperCase()}
                    </span>
                    {deliveryBadge(course.delivery_mode)}
                  </div>
                  <p className="relative text-xs font-medium text-indigo-100/85 truncate">
                    {course.category?.name || "Course"}
                  </p>
                </div>

                <div className="p-5 flex-1 flex flex-col space-y-4">
                  <div>
                    <h2 className="text-base font-bold text-[var(--tx)] line-clamp-2">
                      {course.title}
                    </h2>
                    {course.about && (
                      <p className="mt-1.5 text-xs text-[var(--mu)] line-clamp-2">
                        {course.about}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-[var(--bg)] p-3 text-center">
                    <div>
                      <p className="text-[10px] font-medium text-[var(--mu)] flex items-center justify-center gap-1">
                        <Users className="h-3 w-3" /> Students
                      </p>
                      <p className="mt-0.5 text-sm font-extrabold text-[var(--tx)] tabular-nums">
                        {course.enrollmentCount || 0}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-[var(--mu)] flex items-center justify-center gap-1">
                        <Layers className="h-3 w-3" /> Batches
                      </p>
                      <p className="mt-0.5 text-sm font-extrabold text-[var(--tx)] tabular-nums">
                        {batchCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-medium text-[var(--mu)] flex items-center justify-center gap-1">
                        <ListTree className="h-3 w-3" /> {isLive ? "Classes/Wk" : "Lessons"}
                      </p>
                      <p className="mt-0.5 text-sm font-extrabold text-[var(--tx)] tabular-nums">
                        {isLive ? course.live_classes_per_week || 3 : course.lessonCount || 0}
                      </p>
                    </div>
                  </div>

                  <div className="mt-auto pt-2 flex flex-wrap gap-2">
                    {isLive ? (
                      <Link
                        to="/teacher/live-classes"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-3 py-2 text-xs font-semibold text-white transition-colors"
                      >
                        <CalendarDays className="h-3.5 w-3.5" />
                        Live Classes
                      </Link>
                    ) : (
                      <Link
                        to="/teacher/modules-lessons"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 px-3 py-2 text-xs font-semibold text-white transition-colors"
                      >
                        <ListTree className="h-3.5 w-3.5" />
                        Lessons
                      </Link>
                    )}

                    <Link
                      to="/teacher/materials"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--bd)] px-3 py-2 text-xs font-semibold text-[var(--tx)] hover:bg-[var(--bg)]"
                    >
                      <Folder className="h-3.5 w-3.5" />
                      Materials
                    </Link>

                    {isLive && (
                      <Link
                        to="/teacher/discussions"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--bd)] px-3 py-2 text-xs font-semibold text-[var(--tx)] hover:bg-[var(--bg)]"
                        title="Batch Forum"
                      >
                        <MessagesSquare className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
