import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Formik } from "formik";
import * as Yup from "yup";
import {
  Calendar,
  Hash,
  Layers,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { useAdminBatches } from "../../hooks/admin/useAdminBatches";
import { useAdminCourses } from "../../hooks/admin/useAdminCourses";
import { FormInput, SelectField } from "../../components/ui";
import { confirmAction } from "../../utils/alert";

const batchSchema = Yup.object({
  course_id: Yup.string().required("Course is required"),
  name: Yup.string().trim().required("Batch name is required"),
  code: Yup.string().trim().max(64, "Max 64 characters").nullable(),
  status: Yup.string()
    .oneOf(["upcoming", "active", "completed", "archived"])
    .required(),
  max_students: Yup.number()
    .transform((v, orig) => (orig === "" || orig === null ? null : v))
    .nullable()
    .min(1, "Must be at least 1"),
});

const STATUS_STYLES = {
  active: "bg-emerald-100 text-emerald-700",
  upcoming: "bg-blue-100 text-blue-700",
  completed: "bg-slate-100 text-slate-700",
  archived: "bg-amber-100 text-amber-700",
};

const toDateInput = (value) => {
  if (!value) return "";
  const d = new Date(value);
  return Number.isFinite(d.getTime()) ? d.toISOString().slice(0, 10) : "";
};

export default function AdminBatchesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCourseId = searchParams.get("courseId") || "all";

  const [showForm, setShowForm] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState(initialCourseId);
  const [statusFilter, setStatusFilter] = useState("all");

  const apiFilters = useMemo(() => {
    const next = {};
    if (courseFilter !== "all") next.course_id = courseFilter;
    if (statusFilter !== "all") next.status = statusFilter;
    return next;
  }, [courseFilter, statusFilter]);

  const { batchesQuery, createBatch, updateBatch, deleteBatch } =
    useAdminBatches(apiFilters);
  const { coursesQuery } = useAdminCourses();

  const batches = Array.isArray(batchesQuery.data) ? batchesQuery.data : [];
  const courses = Array.isArray(coursesQuery.data) ? coursesQuery.data : [];

  const handleCourseFilterChange = (val) => {
    setCourseFilter(val);
    if (val === "all") {
      searchParams.delete("courseId");
    } else {
      searchParams.set("courseId", val);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const filteredBatches = useMemo(() => {
    const q = search.trim().toLowerCase();
    return batches.filter((batch) => {
      const matchesCourse =
        courseFilter === "all" || String(batch.course_id) === String(courseFilter);
      const matchesStatus =
        statusFilter === "all" || batch.status === statusFilter;
      const matchesSearch =
        !q ||
        batch.name?.toLowerCase().includes(q) ||
        batch.code?.toLowerCase().includes(q) ||
        batch.course?.title?.toLowerCase().includes(q);
      return matchesCourse && matchesStatus && matchesSearch;
    });
  }, [batches, courseFilter, statusFilter, search]);

  const handleDelete = async (batch) => {
    const res = await confirmAction({
      title: `Delete "${batch.name}"?`,
      text: "This will permanently remove the batch.",
      confirmButtonText: "Delete",
    });
    if (res.isConfirmed) {
      deleteBatch.mutate(batch.id);
    }
  };

  if (batchesQuery.isLoading) {
    return <div className="p-6 text-sm text-gray-500">Loading batches...</div>;
  }

  if (batchesQuery.isError) {
    return (
      <div className="p-6 text-sm text-red-500">Failed to load batches.</div>
    );
  }

  const liveCourses = courses.filter((c) => c.delivery_mode !== "recorded");

  const initialValues = editingBatch
    ? {
        course_id: String(editingBatch.course_id || ""),
        name: editingBatch.name || "",
        code: editingBatch.code || "",
        status: editingBatch.status || "upcoming",
        start_date: toDateInput(editingBatch.start_date),
        end_date: toDateInput(editingBatch.end_date),
        max_students: editingBatch.max_students ?? "",
      }
    : {
        course_id:
          courseFilter !== "all" &&
          liveCourses.some((c) => String(c.id) === String(courseFilter))
            ? String(courseFilter)
            : liveCourses[0]?.id
              ? String(liveCourses[0].id)
              : "",
        name: "",
        code: "",
        status: "upcoming",
        start_date: "",
        end_date: "",
        max_students: "",
      };

  const courseOptions = courses.map((c) => ({
    value: String(c.id),
    label: c.title,
  }));

  const liveCourseOptions = liveCourses.map((c) => ({
    value: String(c.id),
    label: `${c.title} (${(c.delivery_mode || "live").toUpperCase()})`,
  }));

  const statusOptions = [
    { value: "upcoming", label: "Upcoming" },
    { value: "active", label: "Active" },
    { value: "completed", label: "Completed" },
    { value: "archived", label: "Archived" },
  ];

  const isPending = createBatch.isPending || updateBatch.isPending;

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Layers size={21} className="text-indigo-600" />
          <div>
            <h1 className="text-xl font-bold text-gray-900">Manage Batches</h1>
            <p className="text-xs text-gray-500">
              Create and manage course batches. Modules and lessons remain shared
              across each course.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            if (showForm) {
              setShowForm(false);
              setEditingBatch(null);
            } else {
              setEditingBatch(null);
              setShowForm(true);
            }
          }}
          className="flex items-center gap-2 rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-800 transition hover:bg-gray-50"
        >
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? "Close Form" : "Add New Batch"}
        </button>
      </div>

      {/* Create / Edit Batch Form */}
      {showForm && (
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-bold text-gray-800">
            {editingBatch ? "Edit Batch" : "Create New Batch"}
          </h2>

          <Formik
            initialValues={initialValues}
            enableReinitialize
            validationSchema={batchSchema}
            onSubmit={(values, { resetForm }) => {
              const payload = {
                course_id: Number(values.course_id),
                name: values.name.trim(),
                code: values.code?.trim() || null,
                status: values.status,
                start_date: values.start_date || null,
                end_date: values.end_date || null,
                max_students:
                  values.max_students === "" || values.max_students === null
                    ? null
                    : Number(values.max_students),
              };

              if (editingBatch) {
                updateBatch.mutate(
                  { id: editingBatch.id, data: payload },
                  {
                    onSuccess: () => {
                      setEditingBatch(null);
                      setShowForm(false);
                    },
                  }
                );
              } else {
                createBatch.mutate(payload, {
                  onSuccess: () => {
                    resetForm();
                    setShowForm(false);
                  },
                });
              }
            }}
          >
            {({ handleSubmit }) => (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <SelectField
                    name="course_id"
                    label="Course (Live / Mixed Only)"
                    required
                    searchable
                    searchPlaceholder="Search course..."
                    placeholder="Select a live/mixed course"
                    options={editingBatch ? courseOptions : liveCourseOptions}
                  />

                  <FormInput
                    name="name"
                    label="Batch Name"
                    required
                    placeholder="e.g. HSC-2027 Morning Batch"
                    icon={Layers}
                  />

                  <FormInput
                    name="code"
                    label="Batch Code (Optional)"
                    placeholder="e.g. HSC27-M1"
                    icon={Hash}
                  />

                  <SelectField
                    name="status"
                    label="Status"
                    required
                    options={statusOptions}
                  />

                  <FormInput
                    name="start_date"
                    label="Start Date"
                    type="date"
                    icon={Calendar}
                  />

                  <FormInput
                    name="end_date"
                    label="End Date"
                    type="date"
                    icon={Calendar}
                  />

                  <FormInput
                    name="max_students"
                    label="Max Students (Optional)"
                    type="number"
                    min={1}
                    placeholder="e.g. 50"
                    icon={Users}
                  />
                </div>

                <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingBatch(null);
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {isPending
                      ? editingBatch
                        ? "Updating..."
                        : "Creating..."
                      : editingBatch
                        ? "Update Batch"
                        : "Create Batch"}
                  </button>
                </div>
              </form>
            )}
          </Formik>
        </div>
      )}

      {/* Filters & Table */}
      <div className="rounded-xl bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <FormInput
            type="search"
            icon={Search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search batch name, code, or course..."
            containerClassName="min-w-[220px] flex-1"
            className="h-10 rounded-lg bg-white"
          />

          <SelectField
            value={courseFilter}
            onChange={handleCourseFilterChange}
            searchable
            searchPlaceholder="Search course..."
            className="min-w-[200px]"
            options={[{ value: "all", label: "All Courses" }, ...courseOptions]}
          />

          <SelectField
            value={statusFilter}
            onChange={setStatusFilter}
            className="min-w-[150px]"
            options={[{ value: "all", label: "All Statuses" }, ...statusOptions]}
          />
        </div>

        <p className="mb-3 text-sm text-gray-500">
          Showing {filteredBatches.length} of {batches.length} batches
        </p>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-xs font-bold uppercase text-gray-600">
                <th className="px-3 py-3">#</th>
                <th className="px-3 py-3">Batch Name</th>
                <th className="px-3 py-3">Course</th>
                <th className="px-3 py-3">Code</th>
                <th className="px-3 py-3">Schedule</th>
                <th className="px-3 py-3">Capacity</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredBatches.length > 0 ? (
                filteredBatches.map((batch, index) => (
                  <tr key={batch.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3.5 font-semibold text-gray-700">
                      {index + 1}
                    </td>
                    <td className="px-3 py-3.5 font-bold text-gray-900">
                      {batch.name}
                    </td>
                    <td className="px-3 py-3.5 text-gray-700">
                      {batch.course?.title || `Course #${batch.course_id}`}
                    </td>
                    <td className="px-3 py-3.5 font-mono text-xs text-gray-600">
                      {batch.code || "—"}
                    </td>
                    <td className="px-3 py-3.5 text-xs text-gray-600">
                      {batch.start_date || batch.end_date
                        ? `${toDateInput(batch.start_date) || "?"} → ${toDateInput(batch.end_date) || "?"}`
                        : "—"}
                    </td>
                    <td className="px-3 py-3.5 text-gray-700">
                      {batch.max_students ?? "Unlimited"}
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                          STATUS_STYLES[batch.status] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {batch.status}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBatch(batch);
                            setShowForm(true);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className="rounded-lg p-1.5 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
                          aria-label={`Edit ${batch.name}`}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(batch)}
                          disabled={deleteBatch.isPending}
                          className="rounded-lg p-1.5 text-gray-600 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          aria-label={`Delete ${batch.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-sm text-gray-500"
                  >
                    No batches found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
