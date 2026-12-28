import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, FileText, Layers, Loader2, Pencil, PlayCircle, Plus, Trash2, Video, X } from "lucide-react";
import {
  createTeacherLesson,
  createTeacherModule,
  deleteTeacherLesson,
  deleteTeacherModule,
  fetchTeacherCourses,
  fetchTeacherLessons,
  fetchTeacherModules,
  updateTeacherLesson,
  updateTeacherModule,
} from "../../services/lmsService";
import { SelectField } from "../../components/ui";
import { errorToast, successToast } from "../../utils/alert";

const getErrMsg = (err, fallback) =>
  err?.response?.data?.message || err?.message || fallback;

function TeacherModulesSection({ courses, modules, setModules, loading }) {
  const [courseFilter, setCourseFilter] = useState("all");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    courseId: "",
    title: "",
    description: "",
    order: "1",
    isPublished: true,
  });

  const allCourseOptions = useMemo(
    () => courses.map((c) => ({ id: String(c.id), title: c.title, track: c.level })),
    [courses]
  );

  const filteredModules = useMemo(
    () => modules.filter((m) => courseFilter === "all" || m.courseId === courseFilter),
    [modules, courseFilter]
  );

  const openCreate = () => {
    const defaultCourseId = courseFilter !== "all" ? courseFilter : allCourseOptions[0]?.id ?? "";
    const existingCount = modules.filter((m) => m.courseId === defaultCourseId).length;
    setEditingId(null);
    setForm({
      courseId: defaultCourseId,
      title: "",
      description: "",
      order: String(existingCount + 1),
      isPublished: true,
    });
    setModalOpen(true);
  };

  const openEdit = (mod) => {
    setEditingId(mod.id);
    setForm({
      courseId: mod.courseId,
      title: mod.title,
      description: mod.description,
      order: String(mod.order),
      isPublished: mod.isPublished,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const title = form.title.trim();
    if (title.length < 2) {
      const msg = "Module title must be at least 2 characters.";
      setFeedback({ type: "err", text: msg });
      errorToast(msg);
      return;
    }
    const courseTitle = allCourseOptions.find((c) => c.id === form.courseId)?.title ?? "";
    const payload = {
      courseId: form.courseId,
      courseTitle,
      title,
      description: form.description.trim(),
      order: Math.max(1, Number(form.order) || 1),
      isPublished: form.isPublished,
    };
    setSaving(true);
    setFeedback(null);
    try {
      if (editingId) {
        await updateTeacherModule(editingId, payload);
        setModules((prev) =>
          prev.map((m) => (m.id === editingId ? { ...m, ...payload } : m)).sort((a, b) => a.order - b.order)
        );
        const msg = `Updated module "${title}".`;
        setFeedback({ type: "ok", text: msg });
        successToast(msg);
      } else {
        const created = await createTeacherModule(payload);
        setModules((prev) => [...prev, created].sort((a, b) => a.order - b.order));
        const msg = `Created module "${title}".`;
        setFeedback({ type: "ok", text: msg });
        successToast(msg);
      }
      setModalOpen(false);
    } catch (err) {
      const msg = getErrMsg(err, "Failed to save module.");
      setFeedback({ type: "err", text: msg });
      errorToast(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (mod) => {
    setBusyId(mod.id);
    try {
      const next = !mod.isPublished;
      await updateTeacherModule(mod.id, {
        courseId: mod.courseId,
        courseTitle: mod.courseTitle,
        title: mod.title,
        description: mod.description,
        order: mod.order,
        isPublished: next,
      });
      setModules((prev) => prev.map((m) => (m.id === mod.id ? { ...m, isPublished: next } : m)));
      const msg = `Module "${mod.title}" is now ${next ? "Published" : "Draft"}.`;
      setFeedback({ type: "ok", text: msg });
      successToast(msg);
    } catch (err) {
      const msg = getErrMsg(err, "Failed to update module status.");
      setFeedback({ type: "err", text: msg });
      errorToast(msg);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (mod) => {
    setBusyId(mod.id);
    try {
      await deleteTeacherModule(mod.id);
      setModules((prev) => prev.filter((m) => m.id !== mod.id));
      setConfirmDeleteId(null);
      const msg = `Deleted module "${mod.title}".`;
      setFeedback({ type: "ok", text: msg });
      successToast(msg);
    } catch (err) {
      const msg = getErrMsg(err, "Failed to delete module.");
      setFeedback({ type: "err", text: msg });
      errorToast(msg);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-[var(--tx)]">
            Course Modules
          </h2>
          <p className="mt-1 text-sm text-[var(--mu)]">
            Structure chapters and units for your assigned courses before attaching lessons.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SelectField
            value={courseFilter}
            onChange={setCourseFilter}
            searchable
            searchPlaceholder="Search course..."
            aria-label="Filter by course"
            className="min-w-[200px]"
            buttonClassName="py-2 text-xs font-semibold"
            options={[
              { value: "all", label: "All Courses" },
              ...allCourseOptions.map((c) => ({ value: c.id, label: c.title })),
            ]}
          />
          <button
            type="button"
            onClick={openCreate}
            disabled={allCourseOptions.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] hover:opacity-90 disabled:opacity-50 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            New Module
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${
            feedback.type === "ok"
              ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]"
              : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
          Loading modules…
        </div>
      ) : filteredModules.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
          <Layers className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[var(--tx)]">No modules found</p>
          <p className="mt-1 text-xs text-[var(--mu)]">
            {allCourseOptions.length === 0
              ? "No courses are assigned to you yet."
              : 'Click “New Module” to add a chapter unit to your assigned course.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
                <th className="px-5 py-3.5">Order</th>
                <th className="px-4 py-3.5">Module</th>
                <th className="px-4 py-3.5">Course</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bd)]">
              {filteredModules.map((mod) => (
                <tr key={mod.id} className="hover:bg-[var(--bg)]/50">
                  <td className="px-5 py-3.5 text-xs font-bold text-[var(--mu)] tabular-nums">
                    Module {mod.order}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[var(--tx)]">{mod.title}</p>
                    {mod.description && (
                      <p className="text-[11px] text-[var(--mu)] line-clamp-1">{mod.description}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[var(--mu)]">{mod.courseTitle}</td>
                  <td className="px-4 py-3.5 text-center">
                    <span
                      className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                        mod.isPublished
                          ? "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]"
                          : "border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)]"
                      }`}
                    >
                      {mod.isPublished ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busyId === mod.id}
                        onClick={() => handleTogglePublish(mod)}
                        className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--ac)]"
                      >
                        {mod.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(mod)}
                        className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--tx)]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {confirmDeleteId === mod.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={busyId === mod.id}
                            onClick={() => handleDelete(mod)}
                            className="rounded bg-[var(--pr)] px-2 py-1 text-[10px] font-bold text-white"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded border border-[var(--bd)] px-1.5 py-1 text-[10px] text-[var(--mu)]"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(mod.id)}
                          className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--pr)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setModalOpen(false)} aria-hidden="true" />
          <form
            onSubmit={handleSubmit}
            className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--bd)]">
              <h3 className="text-base font-bold text-[var(--tx)]">
                {editingId ? "Edit Module" : "Create Module"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-[var(--mu)] hover:text-[var(--tx)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-3.5">
              <SelectField
                label="Course"
                labelClassName="text-xs font-semibold text-[var(--tx)]"
                searchable
                searchPlaceholder="Search course..."
                disabled={Boolean(editingId)}
                value={form.courseId}
                onChange={(val) => setForm({ ...form, courseId: val })}
                options={allCourseOptions.map((c) => ({
                  value: c.id,
                  label: c.track ? `${c.title} (${c.track})` : c.title,
                }))}
              />
              <div>
                <label className="block text-xs font-semibold text-[var(--tx)] mb-1">
                  Module Title
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., Chapter 3: Number Systems & Logic"
                  className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--tx)] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Topics covered in this module…"
                  className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block text-xs font-semibold text-[var(--tx)] mb-1">Order</label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: e.target.value })}
                    className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] tabular-nums"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs font-semibold text-[var(--tx)] pb-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                    className="rounded border-[var(--bd)]"
                  />
                  Published
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[var(--bd)] bg-[var(--bg)]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {editingId ? "Save Changes" : "Create Module"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function TeacherLessonsSection({ courses, modules, lessons, setLessons, loading }) {
  const [courseFilter, setCourseFilter] = useState("all");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    courseId: "",
    moduleId: "",
    title: "",
    type: "video",
    durationMinutes: "30",
    order: "1",
    contentUrl: "",
    summary: "",
    isFreePreview: false,
    isPublished: true,
  });

  const allCourseOptions = useMemo(
    () => courses.map((c) => ({ id: String(c.id), title: c.title })),
    [courses]
  );
  const courseTitleMap = useMemo(
    () => new Map(allCourseOptions.map((c) => [c.id, c.title])),
    [allCourseOptions]
  );
  const availableModulesForForm = useMemo(
    () => modules.filter((m) => m.courseId === form.courseId),
    [modules, form.courseId]
  );
  const filterModuleOptions = useMemo(
    () => (courseFilter === "all" ? modules : modules.filter((m) => m.courseId === courseFilter)),
    [modules, courseFilter]
  );
  const filteredLessons = useMemo(
    () =>
      lessons.filter(
        (l) =>
          (courseFilter === "all" || l.courseId === courseFilter) &&
          (moduleFilter === "all" || String(l.moduleId) === String(moduleFilter))
      ),
    [lessons, courseFilter, moduleFilter]
  );

  const openCreate = () => {
    const defaultCourseId = courseFilter !== "all" ? courseFilter : allCourseOptions[0]?.id ?? "";
    const firstMod =
      moduleFilter !== "all"
        ? modules.find((m) => String(m.id) === String(moduleFilter))
        : modules.find((m) => m.courseId === defaultCourseId);
    setEditingId(null);
    setForm({
      courseId: defaultCourseId,
      moduleId: firstMod?.id ?? "",
      title: "",
      type: "video",
      durationMinutes: "30",
      order: String(lessons.filter((l) => l.courseId === defaultCourseId).length + 1),
      contentUrl: "",
      summary: "",
      isFreePreview: false,
      isPublished: true,
    });
    setModalOpen(true);
  };

  const openEdit = (lesson) => {
    setEditingId(lesson.id);
    setForm({
      courseId: lesson.courseId,
      moduleId: lesson.moduleId,
      title: lesson.title,
      type: lesson.type,
      durationMinutes: String(lesson.durationMinutes),
      order: String(lesson.order),
      contentUrl: lesson.contentUrl,
      summary: lesson.summary,
      isFreePreview: lesson.isFreePreview,
      isPublished: lesson.isPublished,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const title = form.title.trim();
    if (title.length < 2) {
      const msg = "Lesson title must be at least 2 characters.";
      setFeedback({ type: "err", text: msg });
      errorToast(msg);
      return;
    }
    const chosenMod = modules.find((m) => String(m.id) === String(form.moduleId));
    if (!chosenMod) {
      const msg = "Please select or create a module for this course first.";
      setFeedback({ type: "err", text: msg });
      errorToast(msg);
      return;
    }
    const payload = {
      courseId: form.courseId,
      courseTitle: courseTitleMap.get(form.courseId) || "",
      moduleId: chosenMod.id,
      moduleTitle: chosenMod.title,
      title,
      type: form.type,
      durationMinutes: Math.max(1, Number(form.durationMinutes) || 15),
      order: Math.max(1, Number(form.order) || 1),
      contentUrl: form.contentUrl.trim(),
      summary: form.summary.trim(),
      isFreePreview: form.isFreePreview,
      isPublished: form.isPublished,
    };
    setSaving(true);
    setFeedback(null);
    try {
      if (editingId) {
        await updateTeacherLesson(editingId, payload);
        setLessons((prev) =>
          prev.map((l) => (l.id === editingId ? { ...l, ...payload } : l)).sort((a, b) => a.order - b.order)
        );
        const msg = `Updated lesson "${title}".`;
        setFeedback({ type: "ok", text: msg });
        successToast(msg);
      } else {
        const created = await createTeacherLesson(payload);
        setLessons((prev) => [...prev, created].sort((a, b) => a.order - b.order));
        const msg = `Created lesson "${title}".`;
        setFeedback({ type: "ok", text: msg });
        successToast(msg);
      }
      setModalOpen(false);
    } catch (err) {
      const msg = getErrMsg(err, "Failed to save lesson. Please check fields and retry.");
      setFeedback({ type: "err", text: msg });
      errorToast(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (lesson) => {
    setBusyId(lesson.id);
    try {
      const next = !lesson.isPublished;
      await updateTeacherLesson(lesson.id, {
        courseId: lesson.courseId,
        moduleId: lesson.moduleId,
        moduleTitle: lesson.moduleTitle,
        title: lesson.title,
        type: lesson.type,
        durationMinutes: lesson.durationMinutes,
        order: lesson.order,
        contentUrl: lesson.contentUrl,
        summary: lesson.summary,
        isFreePreview: lesson.isFreePreview,
        isPublished: next,
      });
      setLessons((prev) => prev.map((l) => (l.id === lesson.id ? { ...l, isPublished: next } : l)));
      const msg = `Lesson "${lesson.title}" is now ${next ? "Published" : "Draft"}.`;
      setFeedback({ type: "ok", text: msg });
      successToast(msg);
    } catch (err) {
      const msg = getErrMsg(err, "Failed to update lesson status.");
      setFeedback({ type: "err", text: msg });
      errorToast(msg);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (lesson) => {
    setBusyId(lesson.id);
    try {
      await deleteTeacherLesson(lesson.id);
      setLessons((prev) => prev.filter((l) => l.id !== lesson.id));
      setConfirmDeleteId(null);
      const msg = `Deleted lesson "${lesson.title}".`;
      setFeedback({ type: "ok", text: msg });
      successToast(msg);
    } catch (err) {
      const msg = getErrMsg(err, "Failed to delete lesson.");
      setFeedback({ type: "err", text: msg });
      errorToast(msg);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-[var(--tx)]">
            Course Lessons
          </h2>
          <p className="mt-1 text-sm text-[var(--mu)]">
            Upload video lectures, PDF notes, and live class links inside modules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SelectField
            value={courseFilter}
            onChange={(val) => {
              setCourseFilter(val);
              setModuleFilter("all");
            }}
            searchable
            searchPlaceholder="Search course..."
            aria-label="Filter by course"
            className="min-w-[180px]"
            buttonClassName="py-2 text-xs font-semibold"
            options={[
              { value: "all", label: "All Courses" },
              ...allCourseOptions.map((c) => ({ value: c.id, label: c.title })),
            ]}
          />
          <SelectField
            value={moduleFilter}
            onChange={setModuleFilter}
            searchable
            searchPlaceholder="Search module..."
            aria-label="Filter by module"
            className="min-w-[180px]"
            buttonClassName="py-2 text-xs font-semibold"
            options={[
              { value: "all", label: "All Modules" },
              ...filterModuleOptions.map((m) => ({ value: String(m.id), label: m.title })),
            ]}
          />
          <button
            type="button"
            onClick={openCreate}
            disabled={modules.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ok)] hover:opacity-90 disabled:opacity-50 px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            New Lesson
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${
            feedback.type === "ok"
              ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]"
              : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
          Loading lessons…
        </div>
      ) : filteredLessons.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
          <PlayCircle className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[var(--tx)]">No lessons found</p>
          <p className="mt-1 text-xs text-[var(--mu)]">
            {modules.length === 0
              ? "Create a module first before adding lessons."
              : 'Click “New Lesson” to add a lecture or note.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[var(--bd)] bg-[var(--cd)]">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--bd)] bg-[var(--bg)] text-xs font-semibold text-[var(--mu)]">
                <th className="px-5 py-3.5">Order</th>
                <th className="px-4 py-3.5">Lesson</th>
                <th className="px-4 py-3.5">Module / Course</th>
                <th className="px-4 py-3.5">Type</th>
                <th className="px-4 py-3.5 text-center">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bd)]">
              {filteredLessons.map((lesson) => (
                <tr key={lesson.id} className="hover:bg-[var(--bg)]/50">
                  <td className="px-5 py-3.5 text-xs font-bold text-[var(--mu)] tabular-nums">
                    Lesson {lesson.order}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-[var(--tx)]">{lesson.title}</p>
                    <p className="text-[11px] text-[var(--mu)]">
                      {lesson.durationMinutes} min
                      {lesson.isFreePreview ? " · Free Preview" : ""}
                    </p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-xs font-medium text-[var(--tx)]">{lesson.moduleTitle}</p>
                    <p className="text-[11px] text-[var(--mu)]">
                      {courseTitleMap.get(lesson.courseId) || "—"}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs capitalize text-[var(--mu)]">
                    <span className="inline-flex items-center gap-1">
                      {lesson.type === "note" ? <FileText className="h-3.5 w-3.5" /> : <Video className="h-3.5 w-3.5" />}
                      {lesson.type}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <span
                      className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                        lesson.isPublished
                          ? "border-[var(--ok)]/30 bg-[var(--ok)]/10 text-[var(--ok)]"
                          : "border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)]"
                      }`}
                    >
                      {lesson.isPublished ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busyId === lesson.id}
                        onClick={() => handleTogglePublish(lesson)}
                        className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--ac)]"
                      >
                        {lesson.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(lesson)}
                        className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--tx)]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {confirmDeleteId === lesson.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            disabled={busyId === lesson.id}
                            onClick={() => handleDelete(lesson)}
                            className="rounded bg-[var(--pr)] px-2 py-1 text-[10px] font-bold text-white"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded border border-[var(--bd)] px-1.5 py-1 text-[10px] text-[var(--mu)]"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(lesson.id)}
                          className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--pr)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setModalOpen(false)} aria-hidden="true" />
          <form
            onSubmit={handleSubmit}
            className="relative z-10 w-full max-w-lg rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--bd)]">
              <h3 className="text-base font-bold text-[var(--tx)]">
                {editingId ? "Edit Lesson" : "Create Lesson"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-[var(--mu)] hover:text-[var(--tx)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 space-y-3.5 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <SelectField
                  label="Course"
                  labelClassName="text-xs font-semibold text-[var(--tx)]"
                  searchable
                  searchPlaceholder="Search course..."
                  disabled={Boolean(editingId)}
                  value={form.courseId}
                  onChange={(nextCourse) => {
                    const nextMod = modules.find((m) => m.courseId === nextCourse);
                    setForm({ ...form, courseId: nextCourse, moduleId: nextMod?.id ?? "" });
                  }}
                  options={allCourseOptions.map((c) => ({ value: c.id, label: c.title }))}
                />
                <SelectField
                  label="Module"
                  labelClassName="text-xs font-semibold text-[var(--tx)]"
                  searchable
                  searchPlaceholder="Search module..."
                  value={form.moduleId}
                  onChange={(val) => setForm({ ...form, moduleId: val })}
                  placeholder={availableModulesForForm.length === 0 ? "No modules yet" : "Select module..."}
                  options={availableModulesForForm.map((m) => ({
                    value: m.id,
                    label: `Module ${m.order}: ${m.title}`,
                  }))}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--tx)] mb-1">
                  Lesson Title
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g., Lecture 01: Binary to Decimal Conversion"
                  className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <SelectField
                  label="Type"
                  labelClassName="text-xs font-semibold text-[var(--tx)]"
                  value={form.type}
                  onChange={(val) => setForm({ ...form, type: val })}
                  options={[
                    { value: "video", label: "Video" },
                    { value: "note", label: "Note / PDF" },
                    { value: "live", label: "Live Class" },
                  ]}
                />
                <div>
                  <label className="block text-xs font-semibold text-[var(--tx)] mb-1">Duration (m)</label>
                  <input
                    type="number"
                    min={1}
                    max={600}
                    value={form.durationMinutes}
                    onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                    className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--tx)] mb-1">Order</label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: e.target.value })}
                    className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)] tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--tx)] mb-1">
                  Video / Resource URL
                </label>
                <input
                  value={form.contentUrl}
                  onChange={(e) => setForm({ ...form, contentUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--tx)] mb-1">
                  Summary / Notes
                </label>
                <textarea
                  rows={2}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  placeholder="Short description or study notes…"
                  className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]"
                />
              </div>
              <div className="flex items-center gap-5 pt-1">
                <label className="flex items-center gap-2 text-xs font-semibold text-[var(--tx)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFreePreview}
                    onChange={(e) => setForm({ ...form, isFreePreview: e.target.checked })}
                    className="rounded border-[var(--bd)]"
                  />
                  Free Preview
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-[var(--tx)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                    className="rounded border-[var(--bd)]"
                  />
                  Published
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[var(--bd)] bg-[var(--bg)]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ok)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {editingId ? "Save Changes" : "Create Lesson"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function TeacherModulesLessonsPage() {
  const [activeTab, setActiveTab] = useState("modules");
  const [courses, setCourses] = useState([]);
  const [modules, setModules] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchTeacherCourses(),
      fetchTeacherModules(),
      fetchTeacherLessons(),
    ])
      .then(([courseList, modList, lessonList]) => {
        if (!active) return;
        setCourses(courseList);
        setModules(modList);
        setLessons(lessonList);
      })
      .catch((err) => {
        if (!active) return;
        errorToast(getErrMsg(err, "Failed to load modules and lessons."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--bd)] pb-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
            Modules & Lessons
          </h1>
          <p className="mt-1 text-sm text-[var(--mu)]">
            Organize course chapters, upload recorded lessons, live session links, and notes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("modules")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === "modules"
                ? "bg-[var(--ac)] text-white"
                : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Modules
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("lessons")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === "lessons"
                ? "bg-[var(--ok)] text-white"
                : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"
            }`}
          >
            <PlayCircle className="h-3.5 w-3.5" />
            Lessons
          </button>
        </div>
      </div>

      {activeTab === "modules" ? (
        <TeacherModulesSection
          courses={courses}
          modules={modules}
          setModules={setModules}
          loading={loading}
        />
      ) : (
        <TeacherLessonsSection
          courses={courses}
          modules={modules}
          lessons={lessons}
          setLessons={setLessons}
          loading={loading}
        />
      )}
    </div>
  );
}
