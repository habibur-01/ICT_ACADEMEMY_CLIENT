import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Loader2, Radio, ShoppingCart, Video } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useCourses } from "../../hooks/useCourses";
import { api } from "../../api/client";
import { fetchMyPayments, submitCheckout } from "../../services/lmsService";

function categoryLabel(category) {
  if (!category) return "Course";
  if (typeof category === "string") return category;
  return category.name || "Course";
}

function deliveryBadge(mode) {
  if (mode === "live") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-red-500">
        <Radio className="h-3 w-3" />
        Live
      </span>
    );
  }
  if (mode === "mixed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-600 dark:text-amber-400">
        <Video className="h-3 w-3" />
        Live + Recorded
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-300">
      <BookOpen className="h-3 w-3" />
      Recorded
    </span>
  );
}

export function StudentCourses() {
  const { user, authReady } = useAuth();
  const { addToCart } = useCart();
  const { data: managedCourses = [] } = useCourses();
  const [enrollments, setEnrollments] = useState([]);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);

  const loadData = async () => {
    const [dashRes, payments] = await Promise.all([
      api.get("/api/student/dashboard").catch(() => null),
      fetchMyPayments().catch(() => []),
    ]);
    const list = dashRes?.data?.data?.enrollments ?? [];
    setEnrollments(Array.isArray(list) ? list : []);
    setPendingPayments(
      (Array.isArray(payments) ? payments : []).filter(
        (payment) => payment.status === "pending",
      ),
    );
  };

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    setLoading(true);
    loadData().finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const courseMap = new Map(managedCourses.map((c) => [String(c.id), c]));
  const enrolledSet = new Set(enrollments.map((e) => String(e.courseId ?? e.id)));
  const availableCourses = managedCourses.filter(
    (c) => !enrolledSet.has(String(c.id)),
  );

  const handleQuickFreeEnroll = async (course) => {
    if (!user) return;
    setEnrollingId(course.id);
    try {
      await submitCheckout({ course_ids: [Number(course.id)], method: "free" });
      await loadData();
    } finally {
      setEnrollingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#EE3B2B]" />
        Loading your courses…
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          My Courses
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Access all enrolled lectures, live schedules, chapter notes, and progress checklists.
        </p>
      </div>

      {pendingPayments.length > 0 && (
        <section className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <h2 className="font-bold text-amber-700 dark:text-amber-300">
            Payment waiting for admin approval
          </h2>
          <div className="mt-2 space-y-2">
            {pendingPayments.map((payment) => (
              <div
                key={payment.id}
                className="flex flex-wrap justify-between gap-2 text-sm text-slate-700 dark:text-slate-200"
              >
                <span>
                  {(payment.items || []).map((item) => item.title).join(", ")}
                </span>
                <span className="font-semibold">
                  ৳{Number(payment.total || 0).toLocaleString()} · {payment.method} · TrxID{" "}
                  {payment.trx || "—"}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {enrollments.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-10 text-center">
          <p className="text-base font-bold text-slate-900 dark:text-white">
            No enrolled batches yet
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Enroll in any course below to start tracking your lessons right away.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {enrollments.map((enr) => {
            const courseId = enr.courseId ?? enr.id;
            const course = courseMap.get(String(courseId)) ?? {};
            const courseTitle = enr.courseTitle || course.title || "Course";
            const track = (enr.track || course.level || "ICT").toUpperCase();
            const progress = Number(enr.progressPercent) || 0;
            const statusText = enr.paymentStatus || enr.status || "active";

            return (
              <div
                key={enr.id}
                className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] overflow-hidden shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="relative h-32 bg-gradient-to-br from-[#0B1026] via-[#1B2559] to-[#312E81] p-5 flex flex-col justify-between text-white">
                  {course.image && (
                    <img
                      src={course.image}
                      alt={courseTitle}
                      className="absolute inset-0 h-full w-full object-cover opacity-25"
                    />
                  )}
                  <div className="relative flex items-center justify-between gap-2">
                    <span className="rounded-md bg-white/15 px-2.5 py-0.5 text-[11px] font-bold tracking-wide">
                      {track} ICT
                    </span>
                    {course.delivery_mode && deliveryBadge(course.delivery_mode)}
                  </div>
                  <h2 className="relative text-lg font-bold leading-snug line-clamp-1">
                    {courseTitle}
                  </h2>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>
                      {enr.completedLessonsCount || 0} / {enr.totalLessonsCount || 0}{" "}
                      lessons completed
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {progress}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{
                        width: `${Math.min(100, Math.max(0, progress))}%`,
                      }}
                    />
                  </div>
                  <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                    Enrollment status:{" "}
                    <span className="font-semibold capitalize text-emerald-600 dark:text-emerald-400">
                      {statusText}
                    </span>
                  </p>

                  <div className="mt-auto pt-5">
                    <Link
                      to={`/student/courses/${courseId}`}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B1026] dark:bg-[#EE3B2B] hover:bg-[#182246] dark:hover:bg-[#D62F20] px-4 py-2.5 text-sm font-semibold text-white transition-colors"
                    >
                      Open Course Player
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {availableCourses.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Explore More Batches
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {availableCourses.map((course) => {
              const price = Number(course.price || 0);
              const oldPrice = Number(course.old || 0);
              return (
                <div
                  key={course.id}
                  className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] overflow-hidden shadow-xs hover:shadow-md transition-shadow"
                >
                  <div className="relative h-28 bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-800 p-4 flex flex-col justify-between text-white">
                    {course.image && (
                      <img
                        src={course.image}
                        alt={course.title}
                        className="absolute inset-0 h-full w-full object-cover opacity-25"
                      />
                    )}
                    <div className="relative flex items-center justify-between gap-2">
                      <span className="rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-bold uppercase">
                        {(course.level || "ICT").toUpperCase()}
                      </span>
                      {deliveryBadge(course.delivery_mode)}
                    </div>
                    <p className="relative text-xs font-medium text-white/80 truncate">
                      {categoryLabel(course.category)}
                    </p>
                  </div>

                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                      {course.teacher ? `${course.teacher} · ` : ""}
                      {course.qn ?? 0} MCQs
                    </p>
                    <div className="mt-auto pt-4 flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-2">
                        <span className="text-base font-extrabold text-slate-900 dark:text-white tabular-nums">
                          {price === 0 ? "Free" : `৳${price.toLocaleString()}`}
                        </span>
                        {oldPrice > price && (
                          <span className="text-xs text-slate-400 line-through tabular-nums">
                            ৳{oldPrice.toLocaleString()}
                          </span>
                        )}
                      </div>
                      {price === 0 ? (
                        <button
                          onClick={() => handleQuickFreeEnroll(course)}
                          disabled={enrollingId === course.id}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 px-3.5 py-2 text-xs font-semibold text-white"
                        >
                          {enrollingId === course.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            "Enroll Free"
                          )}
                        </button>
                      ) : (
                        <button
                          onClick={() => addToCart(course)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-[#182246] px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-white"
                        >
                          <ShoppingCart className="h-3.5 w-3.5" />
                          Add to Cart
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
