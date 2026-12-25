import { useMemo, useState } from "react";
import { Formik } from "formik";
import * as Yup from "yup";
import {
  CheckCircle2,
  ClipboardCheck,
  Eye,
  EyeOff,
  FileCheck2,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react";
import {
  useAssignmentSubmissions,
  useManagedAssignments,
} from "../../hooks/useAssignments";
import { FormInput, SelectField } from "../ui";
import { confirmAction } from "../../utils/alert";

const assignmentSchema = Yup.object({
  title: Yup.string().trim().required("Title is required"),
  course_id: Yup.string().required("Course is required"),
  total_marks: Yup.number()
    .min(1, "At least 1 mark")
    .required("Total marks required"),
  status: Yup.string().oneOf(["published", "draft"]).required(),
});

const toDateInput = (v) => {
  if (!v) return "";
  const d = new Date(v);
  return Number.isFinite(d.getTime()) ? d.toISOString().slice(0, 10) : "";
};

export default function AssignmentWorkspace({ scope = "admin" }) {
  const isAdmin = scope === "admin";
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [activeAssignment, setActiveAssignment] = useState(null);
  const [gradeInputs, setGradeInputs] = useState({});

  const {
    assignmentsQuery,
    coursesQuery,
    batchesQuery,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    gradeSubmission,
  } = useManagedAssignments(scope);

  const submissionsQuery = useAssignmentSubmissions(
    scope,
    activeAssignment?.id
  );

  const assignments = Array.isArray(assignmentsQuery.data)
    ? assignmentsQuery.data
    : [];
  const courses = Array.isArray(coursesQuery.data) ? coursesQuery.data : [];
  const batches = Array.isArray(batchesQuery.data) ? batchesQuery.data : [];
  const submissions = Array.isArray(submissionsQuery.data)
    ? submissionsQuery.data
    : [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignments.filter((a) => {
      const matchesCourse =
        courseFilter === "all" || String(a.course_id) === String(courseFilter);
      const matchesSearch =
        !q ||
        a.title?.toLowerCase().includes(q) ||
        a.course?.title?.toLowerCase().includes(q) ||
        a.batch?.name?.toLowerCase().includes(q);
      return matchesCourse && matchesSearch;
    });
  }, [assignments, search, courseFilter]);

  const handleDelete = async (item) => {
    const res = await confirmAction({
      title: `Delete "${item.title}"?`,
      text: "This will permanently remove the assignment and all student submissions.",
      confirmButtonText: "Delete",
    });
    if (res.isConfirmed) {
      deleteAssignment.mutate(item.id);
    }
  };

  const handleToggleStatus = (item) => {
    updateAssignment.mutate({
      id: item.id,
      data: { status: item.status === "published" ? "draft" : "published" },
    });
  };

  const handleGrade = (sub) => {
    const input = gradeInputs[sub.id] || {};
    const marks =
      input.marks_awarded !== undefined
        ? Number(input.marks_awarded)
        : Number(sub.marks_awarded ?? 0);
    const feedback =
      input.feedback !== undefined ? input.feedback : sub.feedback || "";

    gradeSubmission.mutate({
      submissionId: sub.id,
      data: { marks_awarded: marks, feedback },
    });
  };

  const initialValues = editingItem
    ? {
        title: editingItem.title || "",
        course_id: String(editingItem.course_id || ""),
        batch_id: editingItem.batch_id ? String(editingItem.batch_id) : "",
        due_date: toDateInput(editingItem.due_date),
        total_marks: String(editingItem.total_marks ?? 20),
        status: editingItem.status || "published",
        instructions: editingItem.instructions || "",
      }
    : {
        title: "",
        course_id: courses[0]?.id ? String(courses[0].id) : "",
        batch_id: "",
        due_date: "",
        total_marks: "20",
        status: "published",
        instructions: "",
      };

  const isSaving = createAssignment.isPending || updateAssignment.isPending;

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <FileCheck2 size={22} className="text-indigo-600" />
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              {isAdmin ? "Manage Assignments" : "Batch Assignments"}
            </h1>
            <p className="text-xs text-gray-500">
              Create course/batch assignments, review student submissions, and
              grade marks with feedback.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus size={18} />
          New Assignment
        </button>
      </div>

      {/* Filters & List */}
      <div className="rounded-xl bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <FormInput
            type="search"
            icon={Search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assignment, course, or batch..."
            containerClassName="min-w-[220px] flex-1 max-w-md"
            className="h-10 rounded-lg bg-white"
          />

          <SelectField
            value={courseFilter}
            onChange={setCourseFilter}
            searchable
            searchPlaceholder="Search course..."
            className="min-w-[200px]"
            options={[
              { value: "all", label: "All Courses" },
              ...courses.map((c) => ({ value: String(c.id), label: c.title })),
            ]}
          />
        </div>

        {assignmentsQuery.isLoading ? (
          <div className="flex items-center gap-2 py-8 text-sm text-gray-500">
            <Loader2 size={16} className="animate-spin text-indigo-600" />
            Loading assignments...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-200 p-10 text-center text-sm text-gray-500">
            No assignments found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs font-bold uppercase text-gray-600">
                  <th className="px-3 py-3">Assignment</th>
                  <th className="px-3 py-3">Course / Batch</th>
                  <th className="px-3 py-3">Due Date</th>
                  <th className="px-3 py-3">Marks</th>
                  <th className="px-3 py-3">Submissions</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3.5">
                      <p className="font-bold text-gray-900">{item.title}</p>
                      {item.instructions && (
                        <p className="line-clamp-1 max-w-xs text-xs text-gray-500">
                          {item.instructions}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-3.5 text-xs">
                      <p className="font-semibold text-gray-800">
                        {item.course?.title || `Course #${item.course_id}`}
                      </p>
                      <p className="text-gray-500">
                        {item.batch?.name || "All Batches"}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 text-xs text-gray-600">
                      {toDateInput(item.due_date) || "No deadline"}
                    </td>
                    <td className="px-3 py-3.5 font-semibold text-gray-800">
                      {item.total_marks}
                    </td>
                    <td className="px-3 py-3.5">
                      <button
                        type="button"
                        onClick={() => setActiveAssignment(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        <Users size={13} />
                        {item._count?.submissions ?? 0} Submissions
                      </button>
                    </td>
                    <td className="px-3 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(item)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                          item.status === "published"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.status === "published" ? (
                          <Eye size={12} />
                        ) : (
                          <EyeOff size={12} />
                        )}
                        {item.status}
                      </button>
                    </td>
                    <td className="px-3 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItem(item);
                            setModalOpen(true);
                          }}
                          className="rounded-lg p-1.5 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
                          title="Edit Assignment"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="rounded-lg p-1.5 text-gray-600 hover:bg-red-50 hover:text-red-600"
                          title="Delete Assignment"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => {
              setModalOpen(false);
              setEditingItem(null);
            }}
          />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-lg font-bold text-gray-900">
                {editingItem ? "Edit Assignment" : "New Assignment"}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setEditingItem(null);
                }}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <Formik
              initialValues={initialValues}
              enableReinitialize
              validationSchema={assignmentSchema}
              onSubmit={(values, { resetForm }) => {
                const payload = {
                  title: values.title.trim(),
                  course_id: Number(values.course_id),
                  batch_id: values.batch_id ? Number(values.batch_id) : null,
                  due_date: values.due_date || null,
                  total_marks: Number(values.total_marks),
                  status: values.status,
                  instructions: values.instructions.trim() || null,
                };
                if (editingItem) {
                  updateAssignment.mutate(
                    { id: editingItem.id, data: payload },
                    {
                      onSuccess: () => {
                        setEditingItem(null);
                        setModalOpen(false);
                      },
                    }
                  );
                } else {
                  createAssignment.mutate(payload, {
                    onSuccess: () => {
                      resetForm();
                      setModalOpen(false);
                    },
                  });
                }
              }}
            >
              {({ values, handleSubmit, setFieldValue }) => {
                const courseBatches = batches.filter(
                  (b) => String(b.course_id) === String(values.course_id)
                );
                return (
                  <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FormInput
                        name="title"
                        label="Assignment Title"
                        required
                        placeholder="e.g. HTML Table Layout Practical"
                      />

                      <SelectField
                        name="status"
                        label="Status"
                        required
                        options={[
                          { value: "published", label: "Published" },
                          { value: "draft", label: "Draft" },
                        ]}
                      />

                      <SelectField
                        name="course_id"
                        label="Course"
                        required
                        searchable
                        searchPlaceholder="Search course..."
                        value={values.course_id}
                        onChange={(val) => {
                          setFieldValue("course_id", val);
                          setFieldValue("batch_id", "");
                        }}
                        options={courses.map((c) => ({
                          value: String(c.id),
                          label: c.title,
                        }))}
                      />

                      <SelectField
                        name="batch_id"
                        label="Batch (Optional)"
                        searchable
                        searchPlaceholder="Search batch..."
                        placeholder="All Batches"
                        options={[
                          { value: "", label: "All Batches" },
                          ...courseBatches.map((b) => ({
                            value: String(b.id),
                            label: b.name,
                          })),
                        ]}
                      />

                      <FormInput
                        name="due_date"
                        label="Due Date (Optional)"
                        type="date"
                      />

                      <FormInput
                        name="total_marks"
                        label="Total Marks"
                        type="number"
                        min={1}
                        required
                      />
                    </div>

                    <FormInput
                      as="textarea"
                      name="instructions"
                      label="Instructions"
                      rows={3}
                      placeholder="Describe the task and submission requirements..."
                    />

                    <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setModalOpen(false);
                          setEditingItem(null);
                        }}
                        className="rounded-lg border border-gray-200 px-5 py-2 text-sm font-semibold text-gray-700"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSaving}
                        className="rounded-lg bg-indigo-600 px-6 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                      >
                        {isSaving
                          ? "Saving..."
                          : editingItem
                            ? "Update Assignment"
                            : "Create Assignment"}
                      </button>
                    </div>
                  </form>
                );
              }}
            </Formik>
          </div>
        </div>
      )}

      {/* Submissions & Grading Modal */}
      {activeAssignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setActiveAssignment(null)}
          />
          <div className="relative z-10 w-full max-w-3xl rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Submissions: {activeAssignment.title}
                </h3>
                <p className="text-xs text-gray-500">
                  Max Marks: {activeAssignment.total_marks}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveAssignment(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            {submissionsQuery.isLoading ? (
              <div className="flex items-center gap-2 py-8 text-sm text-gray-500">
                <Loader2 size={16} className="animate-spin text-indigo-600" />
                Loading submissions...
              </div>
            ) : submissions.length === 0 ? (
              <p className="py-10 text-center text-sm text-gray-400">
                No student submissions yet.
              </p>
            ) : (
              <div className="max-h-[65vh] space-y-4 overflow-y-auto pr-1">
                {submissions.map((sub) => {
                  const val = gradeInputs[sub.id] || {};
                  return (
                    <div
                      key={sub.id}
                      className="rounded-xl border border-gray-200 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-bold text-gray-900">
                            {sub.student?.name || `Student #${sub.user_id}`}
                          </p>
                          <p className="text-xs text-gray-500">
                            {sub.student?.email} · Submitted{" "}
                            {toDateInput(sub.submitted_at)}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                            sub.status === "graded"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {sub.status === "graded" && <CheckCircle2 size={12} />}
                          {sub.status}
                        </span>
                      </div>

                      {sub.submission_text && (
                        <p className="rounded-lg bg-slate-50 p-3 text-xs text-gray-700 whitespace-pre-wrap">
                          {sub.submission_text}
                        </p>
                      )}

                      {sub.attachment_url && (
                        <a
                          href={sub.attachment_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-block text-xs font-semibold text-indigo-600 hover:underline"
                        >
                          View Attachment Link →
                        </a>
                      )}

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 items-end pt-1">
                        <FormInput
                          label={`Marks (/${activeAssignment.total_marks})`}
                          type="number"
                          min={0}
                          max={activeAssignment.total_marks}
                          value={
                            val.marks_awarded !== undefined
                              ? val.marks_awarded
                              : String(sub.marks_awarded ?? 0)
                          }
                          onChange={(e) =>
                            setGradeInputs((prev) => ({
                              ...prev,
                              [sub.id]: {
                                ...prev[sub.id],
                                marks_awarded: e.target.value,
                              },
                            }))
                          }
                        />
                        <FormInput
                          label="Feedback"
                          placeholder="Great work..."
                          value={
                            val.feedback !== undefined
                              ? val.feedback
                              : sub.feedback || ""
                          }
                          onChange={(e) =>
                            setGradeInputs((prev) => ({
                              ...prev,
                              [sub.id]: {
                                ...prev[sub.id],
                                feedback: e.target.value,
                              },
                            }))
                          }
                        />
                        <button
                          type="button"
                          onClick={() => handleGrade(sub)}
                          disabled={gradeSubmission.isPending}
                          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                        >
                          <ClipboardCheck size={15} />
                          Save Grade
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
