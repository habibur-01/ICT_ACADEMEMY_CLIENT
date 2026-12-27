import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Layers,
  Loader2,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { api } from "../../api/client";
import { FormInput, SelectField } from "../../components/ui";
import { confirmAction, errorToast, successToast } from "../../utils/alert";

export default function AdminInstructorAssignmentsPage() {
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyCourseId, setBusyCourseId] = useState(null);

  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [selectedInstructorId, setSelectedInstructorId] = useState("");
  const [search, setSearch] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      const [coursesRes, batchesRes, instructorsRes] = await Promise.all([
        api.get("/api/admin/courses"),
        api.get("/api/admin/batches").catch(() => ({ data: [] })),
        api.get("/api/admin/instructors"),
      ]);
      const cList = coursesRes.data?.data ?? coursesRes.data;
      const bList = batchesRes.data?.data ?? batchesRes.data;
      const iList = instructorsRes.data?.data ?? instructorsRes.data;

      setCourses(Array.isArray(cList) ? cList : []);
      setBatches(Array.isArray(bList) ? bList : []);
      setInstructors(Array.isArray(iList) ? iList : []);
    } catch (err) {
      errorToast(
        err?.response?.data?.message || "Failed to load assignment data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const courseBatches = useMemo(() => {
    if (!selectedCourseId) return [];
    return batches.filter(
      (b) => String(b.course_id) === String(selectedCourseId)
    );
  }, [batches, selectedCourseId]);

  const activeInstructors = useMemo(
    () => instructors.filter((inst) => (inst.status || "active") === "active"),
    [instructors]
  );

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter(
      (c) =>
        c.title?.toLowerCase().includes(q) ||
        c.instructor?.name?.toLowerCase().includes(q) ||
        c.teacher?.toLowerCase().includes(q)
    );
  }, [courses, search]);

  const batchesByCourse = useMemo(() => {
    const map = new Map();
    batches.forEach((b) => {
      const key = String(b.course_id);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(b);
    });
    return map;
  }, [batches]);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!selectedCourseId || !selectedBatchId || !selectedInstructorId) {
      errorToast("Please select course, batch, and instructor.");
      return;
    }

    setSaving(true);
    try {
      await api.post(`/api/admin/batches/${selectedBatchId}/instructors`, {
        instructor_id: Number(selectedInstructorId),
      });
      successToast("Instructor assigned to batch successfully");
      setSelectedInstructorId("");
      await loadData();
    } catch (err) {
      errorToast(
        err?.response?.data?.message || "Failed to assign instructor."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveFromBatch = async (batchId, instructorId, label) => {
    const res = await confirmAction({
      title: "Remove batch instructor?",
      text: `Unassign ${label} from this batch?`,
      confirmButtonText: "Remove",
    });
    if (!res.isConfirmed) return;

    try {
      await api.delete(`/api/admin/batches/${batchId}/instructors/${instructorId}`);
      successToast("Instructor removed from batch");
      await loadData();
    } catch (err) {
      errorToast(
        err?.response?.data?.message || "Failed to remove batch instructor."
      );
    }
  };

  const handleRemove = async (course) => {
    const res = await confirmAction({
      title: "Remove instructor?",
      text: `Unassign instructor from "${course.title}"?`,
      confirmButtonText: "Remove",
    });
    if (!res.isConfirmed) return;

    setBusyCourseId(course.id);
    try {
      await api.delete(`/api/admin/courses/${course.id}/instructor`);
      successToast("Instructor removed from course");
      await loadData();
    } catch (err) {
      errorToast(
        err?.response?.data?.message || "Failed to remove instructor."
      );
    } finally {
      setBusyCourseId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 p-6 text-sm text-gray-500">
        <Loader2 size={18} className="animate-spin text-indigo-600" />
        Loading instructor assignments...
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <UserCheck size={22} className="text-indigo-600" />
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Assign Course & Batch
            </h1>
            <p className="text-xs text-gray-500">
              Assign instructors to courses and review associated batches.
            </p>
          </div>
        </div>

        <Link
          to="/admin/courses/batches"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
        >
          <Layers size={15} />
          Manage Batches
        </Link>
      </div>

      {/* Assignment Form */}
      <form
        onSubmit={handleAssign}
        className="rounded-xl bg-white p-5 shadow-sm space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-gray-800">
          <UserPlus size={18} className="text-indigo-600" />
          Assign Instructor
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <SelectField
            label="Course"
            required
            searchable
            searchPlaceholder="Search course..."
            placeholder="Select a course"
            value={selectedCourseId}
            onChange={(val) => {
              setSelectedCourseId(val);
              const firstBatch = batches.find(
                (b) => String(b.course_id) === String(val)
              );
              setSelectedBatchId(firstBatch ? String(firstBatch.id) : "");
            }}
            options={courses.map((c) => ({
              value: String(c.id),
              label: c.title,
            }))}
          />

          <SelectField
            label="Batch"
            required
            searchable
            searchPlaceholder="Search batch..."
            placeholder={
              !selectedCourseId
                ? "Select a course first"
                : courseBatches.length === 0
                  ? "No batches in this course"
                  : "Select a batch"
            }
            disabled={!selectedCourseId || courseBatches.length === 0}
            value={selectedBatchId}
            onChange={setSelectedBatchId}
            options={courseBatches.map((b) => ({
              value: String(b.id),
              label: `${b.name}${b.code ? ` (${b.code})` : ""}`,
            }))}
          />

          <SelectField
            label="Instructor"
            required
            searchable
            searchPlaceholder="Search instructor..."
            placeholder="Select an instructor"
            value={selectedInstructorId}
            onChange={setSelectedInstructorId}
            options={activeInstructors.map((inst) => ({
              value: String(inst.id),
              label: `${inst.name}${inst.role ? ` — ${inst.role}` : ""}`,
            }))}
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Assigning...
              </>
            ) : (
              <>
                <UserPlus size={16} />
                Assign Instructor
              </>
            )}
          </button>
        </div>
      </form>

      {/* Assignments Table */}
      <div className="rounded-xl bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <FormInput
            type="search"
            icon={Search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search course or instructor..."
            containerClassName="min-w-[220px] flex-1 max-w-md"
            className="h-10 rounded-lg bg-white"
          />
          <p className="text-xs text-gray-500">
            Showing {filteredCourses.length} courses
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-xs font-bold uppercase text-gray-600">
                <th className="px-3 py-3">Course</th>
                <th className="px-3 py-3">Batches</th>
                <th className="px-3 py-3">Assigned Instructor</th>
                <th className="px-3 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredCourses.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-10 text-center text-sm text-gray-500"
                  >
                    No courses found.
                  </td>
                </tr>
              ) : (
                filteredCourses.map((course) => {
                  const courseBatchList =
                    batchesByCourse.get(String(course.id)) || [];
                  const batchAssignments = courseBatchList.flatMap((b) =>
                    (b.instructors || []).map((bi) => ({
                      key: `${b.id}-${bi.id}`,
                      batchId: b.id,
                      batchName: b.name,
                      instructorId: bi.instructor_id,
                      name: bi.instructor?.name || "Instructor",
                    }))
                  );

                  return (
                    <tr key={course.id} className="hover:bg-slate-50">
                      <td className="px-3 py-3.5">
                        <div className="flex flex-wrap items-center gap-2 font-bold text-gray-900">
                          <BookOpen size={15} className="text-indigo-600" />
                          <span>{course.title}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              course.delivery_mode === "live"
                                ? "bg-rose-100 text-rose-700"
                                : course.delivery_mode === "mixed"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-indigo-100 text-indigo-700"
                            }`}
                          >
                            {course.delivery_mode || "recorded"}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-3.5">
                        {courseBatchList.length === 0 ? (
                          <span className="text-xs text-gray-400">
                            No batches
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {courseBatchList.map((b) => (
                              <span
                                key={b.id}
                                className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-gray-700"
                              >
                                {b.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3.5">
                        {batchAssignments.length === 0 ? (
                          <span className="text-xs text-gray-400">
                            Unassigned
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {batchAssignments.map((ba) => (
                              <span
                                key={ba.key}
                                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700"
                              >
                                <UserCheck size={12} />
                                {ba.name}
                                <span className="text-[10px] text-indigo-500">
                                  ({ba.batchName})
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleRemoveFromBatch(
                                      ba.batchId,
                                      ba.instructorId,
                                      ba.name
                                    )
                                  }
                                  className="ml-0.5 text-indigo-400 hover:text-red-600"
                                  title={`Remove ${ba.name} from ${ba.batchName}`}
                                >
                                  ×
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-3.5 text-right">
                        {batchAssignments.length > 0 ? (
                          <button
                            type="button"
                            onClick={async () => {
                              const ok = await confirmAction({
                                title: "Remove all instructors?",
                                text: `Unassign all batch instructors from "${course.title}"?`,
                                confirmButtonText: "Remove All",
                              });
                              if (!ok.isConfirmed) return;
                              setBusyCourseId(course.id);
                              try {
                                await Promise.all(
                                  batchAssignments.map((ba) =>
                                    api.delete(
                                      `/api/admin/batches/${ba.batchId}/instructors/${ba.instructorId}`
                                    )
                                  )
                                );
                                successToast("Instructors removed");
                                await loadData();
                              } finally {
                                setBusyCourseId(null);
                              }
                            }}
                            disabled={busyCourseId === course.id}
                            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 size={14} />
                            Remove
                          </button>
                        ) : (
                          <span className="text-xs text-gray-300">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
