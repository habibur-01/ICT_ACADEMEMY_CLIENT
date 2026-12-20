import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Loader2, Pencil, Plus, X } from "lucide-react";
import { CATALOG_COURSES } from "../../data/catalog";
import { useAuth } from "../../context/AuthContext";
import { createManagedCourse, fetchAllEnrollments, fetchManagedCourses, updateManagedCourse } from "../../services/lmsService";
const EMPTY_FORM = {
  title: "",
  subtitle: "",
  track: "HSC",
  category: "Regular Batch",
  price: "1200",
  originalPrice: "1600",
  lessonCount: "24",
  mcqCount: "500",
  isPublished: true
};
export function TeacherCoursesPage() {
  const { user, profile } = useAuth();
  const [customCourses, setCustomCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  useEffect(() => {
    let active = true;
    Promise.all([fetchManagedCourses().catch(() => []), fetchAllEnrollments().catch(() => [])]).then(([courseList, enrList]) => {
      if (!active) return;
      setCustomCourses(courseList);
      setEnrollments(enrList);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);
  const enrollmentCountFor = (courseId) => enrollments.filter((e) => e.courseId === courseId).length;
  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      track: profile?.track ?? "HSC"
    });
    setModalOpen(true);
  };
  const openEdit = (course) => {
    setEditing(course);
    setForm({
      title: course.title,
      subtitle: course.subtitle,
      track: course.track,
      category: course.category,
      price: String(course.price),
      originalPrice: String(course.originalPrice),
      lessonCount: String(course.lessonCount),
      mcqCount: String(course.mcqCount),
      isPublished: course.isPublished
    });
    setModalOpen(true);
  };
  const handleSave = async (e) => {
    e.preventDefault();
    if (!user || !profile) return;
    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        title: form.title,
        subtitle: form.subtitle,
        track: form.track,
        category: form.category,
        price: Math.max(0, Number(form.price) || 0),
        originalPrice: Math.max(0, Number(form.originalPrice) || 0),
        lessonCount: Math.max(0, Math.round(Number(form.lessonCount) || 0)),
        mcqCount: Math.max(0, Math.round(Number(form.mcqCount) || 0)),
        isPublished: form.isPublished
      };
      if (editing) {
        await updateManagedCourse(editing.id, payload);
        setCustomCourses((prev) => prev.map((c) => c.id === editing.id ? {
          ...c,
          ...payload
        } : c));
        setFeedback({
          type: "ok",
          text: "Course updated."
        });
      } else {
        const created = await createManagedCourse({
          ...payload,
          instructorId: user.uid,
          instructorName: profile.displayName
        });
        setCustomCourses((prev) => [created, ...prev]);
        setFeedback({
          type: "ok",
          text: "New course created."
        });
      }
      setModalOpen(false);
    } catch {
      setFeedback({
        type: "err",
        text: "Could not save course. You can only edit courses you created."
      });
    } finally {
      setSaving(false);
    }
  };
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
          My Courses
        </h1>
        <p className="mt-1 text-sm text-[var(--mu)]">
          View assigned catalog batches and create or update your custom ICT courses.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Link to="/teacher/modules-lessons" className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-3.5 py-2 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)]">
          Modules & Lessons
        </Link>
        <button type="button" onClick={openCreate} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ac)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
          <Plus className="h-4 w-4" />
          New Course
        </button>
      </div>
    </div>

    {feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
      {feedback.text}
    </div>}

    {loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
      <Loader2 className="h-4 w-4 animate-spin text-[var(--ac)]" />
      Loading courses…
    </div> : <div className="space-y-8">
      {/* Custom / Instructor-created Courses */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[var(--tx)]">
          Created Courses ({customCourses.length})
        </h2>
        {customCourses.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-8 text-center">
          <BookOpen className="h-7 w-7 text-[var(--mu)] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[var(--tx)]">No custom courses yet</p>
          <p className="text-xs text-[var(--mu)] mt-1">
            Create a batch above or manage the core catalog courses below.
          </p>
        </div> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {customCourses.map((course) => {
            const canEdit = profile?.role === "admin" || course.instructorId === user?.uid;
            return <article key={course.id} className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md border border-[var(--ac)]/30 bg-[var(--ac)]/10 px-2 py-0.5 text-[11px] font-semibold text-[var(--ac)]">
                    {course.track}
                  </span>
                  <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${course.isPublished ? "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]" : "border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)]"}`}>
                    {course.isPublished ? "Published" : "Draft"}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-[var(--tx)]">
                  {course.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--mu)] line-clamp-2">
                  {course.subtitle}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--bd)] pt-3 text-xs">
                <span className="text-[var(--mu)] tabular-nums">
                  {enrollmentCountFor(course.id)} enrolled · ৳{course.price.toLocaleString()}
                </span>
                {canEdit && <button type="button" onClick={() => openEdit(course)} className="inline-flex items-center gap-1 rounded-lg border border-[var(--bd)] px-2.5 py-1 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)]">
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>}
              </div>
            </article>;
          })}
        </div>}
      </section>

      {/* Core Catalog Courses */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[var(--tx)]">
          Academy Catalog Batches ({CATALOG_COURSES.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATALOG_COURSES.map((course) => <article key={course.id} className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md border border-[var(--ok)]/30 bg-[var(--ok)]/10 px-2 py-0.5 text-[11px] font-semibold text-[var(--ok)]">
                  {course.track}
                </span>
                <span className="text-[11px] text-[var(--mu)]">{course.category}</span>
              </div>
              <h3 className="mt-3 text-base font-bold text-[var(--tx)]">{course.title}</h3>
              <p className="mt-1 text-xs text-[var(--mu)] line-clamp-2">{course.subtitle}</p>
            </div>

            <div className="flex items-center justify-between border-t border-[var(--bd)] pt-3 text-xs">
              <span className="text-[var(--mu)] tabular-nums">
                {enrollmentCountFor(course.id)} enrolled · {course.lessons.length} lessons
              </span>
              <Link to={`/courses/${course.id}`} className="font-semibold text-[var(--ac)] hover:underline">
                View →
              </Link>
            </div>
          </article>)}
        </div>
      </section>
    </div>}

    {modalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/60" onClick={() => setModalOpen(false)} aria-hidden="true" />
      <form onSubmit={handleSave} className="relative z-10 w-full max-w-lg rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--bd)]">
          <h3 className="text-base font-bold text-[var(--tx)]">
            {editing ? "Edit Course" : "Create New Course"}
          </h3>
          <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-[var(--mu)] hover:text-[var(--tx)]">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5 space-y-3.5 max-h-[75vh] overflow-y-auto">
          <div>
            <label className="block text-xs font-semibold text-[var(--tx)] mb-1">Title</label>
            <input required value={form.title} onChange={(e) => setForm({
              ...form,
              title: e.target.value
            })} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--tx)] mb-1">
              Subtitle
            </label>
            <input required value={form.subtitle} onChange={(e) => setForm({
              ...form,
              subtitle: e.target.value
            })} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--tx)] mb-1">Track</label>
              <select value={form.track} onChange={(e) => setForm({
                ...form,
                track: e.target.value
              })} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]">
                <option value="SSC">SSC</option>
                <option value="HSC">HSC</option>
                <option value="Admission">Admission</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--tx)] mb-1">
                Category
              </label>
              <select value={form.category} onChange={(e) => setForm({
                ...form,
                category: e.target.value
              })} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]">
                <option value="Regular Batch">Regular Batch</option>
                <option value="MCQ Exam">MCQ Exam</option>
                <option value="Crash Course">Crash Course</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--tx)] mb-1">
                Price (৳)
              </label>
              <input type="number" min={0} value={form.price} onChange={(e) => setForm({
                ...form,
                price: e.target.value
              })} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] tabular-nums" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--tx)] mb-1">
                Original Price (৳)
              </label>
              <input type="number" min={0} value={form.originalPrice} onChange={(e) => setForm({
                ...form,
                originalPrice: e.target.value
              })} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] tabular-nums" />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--tx)] cursor-pointer">
            <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({
              ...form,
              isPublished: e.target.checked
            })} className="accent-[var(--ok)]" />
            Publish immediately
          </label>
        </div>
        <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[var(--bd)] bg-[var(--bg)]">
          <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]">
            Cancel
          </button>
          <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ac)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {editing ? "Update" : "Create"}
          </button>
        </div>
      </form>
    </div>}
  </div>;
}
