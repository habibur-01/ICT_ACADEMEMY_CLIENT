import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Loader2, ShoppingCart } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useCourses } from "../../hooks/useCourses";
import { getCourseById } from "../../data/catalog";
import {
  fetchMyEnrollments,
  fetchMyPayments,
  submitCheckout,
} from "../../services/lmsService";
export function StudentCourses() {
  const { user, authReady } = useAuth();
  const { addToCart } = useCart();
  const { data: managedCourses = [] } = useCourses();
  const [enrollments, setEnrollments] = useState([]);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState(null);
  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    fetchMyEnrollments(user.uid)
      .then((records) => {
        if (active) setEnrollments(records);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    fetchMyPayments()
      .then((payments) => {
        if (active) setPendingPayments(payments.filter((payment) => payment.status === "pending"));
      })
      .catch(() => {
        if (active) setPendingPayments([]);
      });
    return () => {
      active = false;
    };
  }, [authReady, user]);
  const enrolledSet = new Set(enrollments.map((e) => String(e.courseId ?? e.id)));
  const sourceCourses = managedCourses;
  const availableCourses = sourceCourses.filter(
    (c) => !enrolledSet.has(String(c.id)),
  );
  const handleQuickFreeEnroll = async (course) => {
    if (!user) return;
    setEnrollingId(course.id);
    try {
      await submitCheckout({ course_ids: [Number(course.id)], method: "free" });
      const payments = await fetchMyPayments();
      setPendingPayments(payments.filter((payment) => payment.status === "pending"));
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
          Access all enrolled lectures, chapter notes, and progress checklists.
        </p>
      </div>

      {pendingPayments.length > 0 && <section className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
        <h2 className="font-bold text-amber-700 dark:text-amber-300">Payment waiting for admin approval</h2>
        <div className="mt-2 space-y-2">
          {pendingPayments.map((payment) => <div key={payment.id} className="flex flex-wrap justify-between gap-2 text-sm text-slate-700 dark:text-slate-200">
            <span>{(payment.items || []).map((item) => item.title).join(", ")}</span>
            <span className="font-semibold">৳{payment.total.toLocaleString()} · {payment.method} · TrxID {payment.trx || "—"}</span>
          </div>)}
        </div>
      </section>}

      {enrollments.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-10 text-center">
          <p className="text-base font-bold text-slate-900 dark:text-white">
            No enrolled batches yet
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Enroll in any course below to start tracking your lessons right
            away.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {enrollments.map((enr) => {
            const courseId = enr.courseId ?? enr.id;
            const course = getCourseById(courseId) ?? enr;
            const courseTitle = enr.courseTitle || course.title;
            const track = enr.track || course.track || course.level || "";
            const progress = Number(enr.progressPercent) || 0;
            return (
              <div
                key={enr.id}
                className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] overflow-hidden"
              >
                <div
                  className={`h-28 ${course?.gradientClass ?? "bg-indigo-700"} p-5 flex items-end justify-between text-white`}
                >
                  <div>
                    <p className="text-xs font-medium text-white/85">
                      {track} ICT
                    </p>
                    <h2 className="text-lg font-bold leading-snug">
                      {courseTitle}
                    </h2>
                  </div>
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
                    <span
                      className="font-semibold capitalize text-emerald-600 dark:text-emerald-400"
                    >
                      {enr.paymentStatus || "active"}
                    </span>
                    {enr.paymentRef ? ` · Ref: ${enr.paymentRef}` : ""}
                  </p>

                  <Link
                    to={`/student/courses/${courseId}`}
                    className="mt-auto pt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0B1026] dark:bg-[#EE3B2B] hover:bg-[#182246] dark:hover:bg-[#D62F20] px-4 py-2.5 text-sm font-semibold text-white transition-colors"
                  >
                    Open Course Player
                    <ArrowRight className="h-4 w-4" />
                  </Link>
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
            {availableCourses.map((course) => (
              <div
                key={course.id}
                className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5"
              >
                <p className="text-xs font-semibold text-[#EE3B2B] dark:text-[#FF7A5C]">
                  {course.track || course.level} · {course.category || "Course"}
                </p>
                <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                  {course.title}
                </h3>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  {course.lessonCount ?? course.qn ?? 0} lessons / MCQs
                </p>
                <div className="mt-auto pt-4 flex items-center justify-between">
                  <span className="text-base font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {course.price === 0
                      ? "Free"
                      : `৳${course.price.toLocaleString()}`}
                  </span>
                  {course.price === 0 ? (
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
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
