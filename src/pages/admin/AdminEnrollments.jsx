import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Trash2,
  X,
  Users,
  BookOpen,
  CheckCircle2,
  Clock,
  Pencil,
} from "lucide-react";
import { useAdminEnrollments } from "../../hooks/admin/useAdminEnrollments";
import { useAdminStudents } from "../../hooks/admin/useAdminStudents";
import { useAdminCourses } from "../../hooks/admin/useAdminCourses";
import { FormInput, SelectField } from "../../components/ui";
import { confirmAction } from "../../utils/alert";

export default function AdminEnrollments() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [courseFilter, setCourseFilter] = useState("all");

  const apiFilters = useMemo(() => {
    const next = {};
    if (statusFilter !== "all") next.status = statusFilter;
    if (courseFilter !== "all") next.course_id = courseFilter;
    return next;
  }, [statusFilter, courseFilter]);

  const {
    enrollmentsQuery,
    createEnrollment,
    updateEnrollment,
    deleteEnrollment,
  } = useAdminEnrollments(apiFilters);
  const { studentsQuery } = useAdminStudents();
  const { coursesQuery } = useAdminCourses();

  const enrollments = Array.isArray(enrollmentsQuery.data)
    ? enrollmentsQuery.data
    : [];
  const students = Array.isArray(studentsQuery.data) ? studentsQuery.data : [];
  const courses = Array.isArray(coursesQuery.data) ? coursesQuery.data : [];

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEnrollment, setEditingEnrollment] = useState(null);

  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [status, setStatus] = useState("active");
  const [formError, setFormError] = useState("");

  const filteredEnrollments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrollments.filter((item) => {
      const studentName = item.student?.name || "";
      const studentEmail = item.student?.email || "";
      const courseTitle = item.course?.title || "";
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;
      const matchesCourse =
        courseFilter === "all" ||
        String(item.course_id) === String(courseFilter);
      const matchesQuery =
        !q ||
        studentName.toLowerCase().includes(q) ||
        studentEmail.toLowerCase().includes(q) ||
        courseTitle.toLowerCase().includes(q);
      return matchesStatus && matchesCourse && matchesQuery;
    });
  }, [enrollments, search, statusFilter, courseFilter]);

  const activeCount = enrollments.filter((e) => e.status === "active").length;
  const pendingCount = enrollments.filter((e) => e.status === "pending").length;

  const openCreateModal = () => {
    setEditingEnrollment(null);
    setStudentId("");
    setCourseId("");
    setStatus("active");
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingEnrollment(item);
    setStudentId(String(item.user_id || ""));
    setCourseId(String(item.course_id || ""));
    setStatus(item.status || "active");
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    const cId = Number(courseId);
    if (editingEnrollment) {
      if (!cId) {
        setFormError("Please select a course.");
        return;
      }
      updateEnrollment.mutate(
        {
          id: editingEnrollment.id,
          data: { course_id: cId, status },
        },
        {
          onSuccess: () => {
            setModalOpen(false);
            setEditingEnrollment(null);
          },
        }
      );
      return;
    }

    const sId = Number(studentId);
    if (!sId || !cId) {
      setFormError("Please select both a student and a course.");
      return;
    }

    createEnrollment.mutate(
      { user_id: sId, course_id: cId, status },
      {
        onSuccess: () => {
          setModalOpen(false);
        },
      }
    );
  };

  const handleDelete = async (item) => {
    const studentName = item.student?.name || item.student?.email || "this student";
    const courseTitle = item.course?.title || `Course #${item.course_id}`;
    const res = await confirmAction({
      title: `Remove enrollment?`,
      text: `Remove ${studentName} from "${courseTitle}"?`,
      confirmButtonText: "Remove",
    });
    if (res.isConfirmed) {
      deleteEnrollment.mutate(item.id);
    }
  };

  const isSaving = createEnrollment.isPending || updateEnrollment.isPending;

  if (enrollmentsQuery.isLoading) {
    return <div className="p-6 text-sm text-gray-500">Loading enrollments...</div>;
  }

  if (enrollmentsQuery.isError) {
    return (
      <div className="p-6 text-sm text-red-500">
        {enrollmentsQuery.error?.message || "Failed to load enrollments."}
      </div>
    );
  }

  return (
    <div className="min-h-full bg-bg p-4 text-text sm:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-text sm:text-2xl">
            Enrollments
          </h1>
          <p className="text-sm text-muted">
            Enroll students into courses, update course/status, or remove enrollments.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          <span>Enroll Student</span>
        </button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent/15 text-accent">
            <Users size={20} />
          </div>
          <div>
            <p className="text-xs text-muted">Total Enrollments</p>
            <p className="text-xl font-bold text-text">{enrollments.length}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-ok/15 text-ok">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <p className="text-xs text-muted">Active</p>
            <p className="text-xl font-bold text-text">{activeCount}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/15 text-primary">
            <Clock size={20} />
          </div>
          <div>
            <p className="text-xs text-muted">Pending</p>
            <p className="text-xl font-bold text-text">{pendingCount}</p>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="mb-4 flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <FormInput
          type="text"
          icon={Search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search student, email, or course..."
          containerClassName="flex-1 sm:max-w-sm"
          className="h-10 rounded-lg"
        />

        <div className="flex flex-wrap items-center gap-3">
          <SelectField
            value={courseFilter}
            onChange={setCourseFilter}
            searchable
            searchPlaceholder="Search course..."
            className="min-w-[200px]"
            options={[
              { value: "all", label: "All Courses" },
              ...courses.map((c) => ({
                value: String(c.id),
                label: c.title,
              })),
            ]}
          />

          <SelectField
            value={statusFilter}
            onChange={setStatusFilter}
            className="min-w-[140px]"
            options={[
              { value: "all", label: "All Status" },
              { value: "active", label: "Active" },
              { value: "pending", label: "Pending" },
            ]}
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-bg/60 text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Course</th>
                <th className="px-4 py-3 font-semibold">Method</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Enrolled Date</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredEnrollments.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-muted"
                  >
                    No enrollments found.
                  </td>
                </tr>
              ) : (
                filteredEnrollments.map((item) => (
                  <tr key={item.id} className="transition hover:bg-bg/50">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-text">
                        {item.student?.name || `Student #${item.user_id}`}
                      </p>
                      <p className="text-xs text-muted">
                        {item.student?.email || "—"}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2 text-text">
                        <BookOpen size={15} className="shrink-0 text-accent" />
                        <span>{item.course?.title || `Course #${item.course_id}`}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs uppercase text-muted">
                      {item.method || "admin"}
                      {item.trx ? ` · ${item.trx}` : ""}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          item.status === "active"
                            ? "bg-ok/15 text-ok"
                            : "bg-primary/15 text-primary"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-muted">
                      {item.at ? new Date(item.at).toISOString().slice(0, 10) : "—"}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          title="Edit enrollment"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          disabled={deleteEnrollment.isPending}
                          title="Remove enrollment"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-primary/10 hover:text-primary disabled:opacity-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enroll / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card shadow-xl">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="text-lg font-bold text-text">
                {editingEnrollment ? "Update Enrollment" : "Enroll Student"}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  setEditingEnrollment(null);
                }}
                aria-label="Close modal"
                className="rounded-lg p-1 text-muted transition hover:bg-bg hover:text-text"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              {formError && (
                <div className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-primary">
                  {formError}
                </div>
              )}

              {editingEnrollment ? (
                <div className="rounded-lg border border-border bg-bg/60 px-3 py-2.5 text-sm">
                  <p className="text-xs text-muted">Student</p>
                  <p className="font-semibold text-text">
                    {editingEnrollment.student?.name || `Student #${editingEnrollment.user_id}`}
                    {editingEnrollment.student?.email
                      ? ` (${editingEnrollment.student.email})`
                      : ""}
                  </p>
                </div>
              ) : (
                <SelectField
                  label="Select Student"
                  labelClassName="text-sm font-medium text-text"
                  searchable
                  searchPlaceholder="Search student..."
                  placeholder="-- Choose a student --"
                  value={studentId}
                  onChange={setStudentId}
                  options={students.map((s) => ({
                    value: String(s.id),
                    label: `${s.name} (${s.email})`,
                  }))}
                />
              )}

              <SelectField
                label="Select Course"
                labelClassName="text-sm font-medium text-text"
                searchable
                searchPlaceholder="Search course..."
                placeholder="-- Choose a course --"
                value={courseId}
                onChange={setCourseId}
                options={courses.map((c) => ({
                  value: String(c.id),
                  label: c.title,
                }))}
              />

              <SelectField
                label="Status"
                labelClassName="text-sm font-medium text-text"
                value={status}
                onChange={setStatus}
                options={[
                  { value: "active", label: "Active" },
                  { value: "pending", label: "Pending" },
                ]}
              />

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    setEditingEnrollment(null);
                  }}
                  className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text transition hover:bg-bg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  {isSaving
                    ? "Saving..."
                    : editingEnrollment
                      ? "Update Enrollment"
                      : "Enroll Now"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
