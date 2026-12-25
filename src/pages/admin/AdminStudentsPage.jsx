import { useMemo, useState } from "react";
import { Formik } from "formik";
import * as Yup from "yup";
import {
  CheckCircle2,
  Eye,
  FileDown,
  Lock,
  Mail,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useAdminStudents } from "../../hooks/admin/useAdminStudents";
import { studentService } from "../../server/student/studentService";
import { FormInput, SelectField } from "../../components/ui";
import { confirmAction, errorToast } from "../../utils/alert";

const createStudentSchema = Yup.object({
  name: Yup.string().trim().min(2, "Name must be at least 2 characters").required("Name is required"),
  email: Yup.string().trim().email("Enter a valid email address").required("Email is required"),
  password: Yup.string().min(6, "Password must be at least 6 characters").required("Password is required"),
  emailVerified: Yup.string().oneOf(["true", "false"]).required(),
});

const editStudentSchema = Yup.object({
  name: Yup.string().trim().min(2, "Name must be at least 2 characters").required("Name is required"),
  email: Yup.string().trim().email("Enter a valid email address").required("Email is required"),
  password: Yup.string()
    .transform((v) => (v === "" ? undefined : v))
    .min(6, "Password must be at least 6 characters")
    .notRequired(),
  emailVerified: Yup.string().oneOf(["true", "false"]).required(),
});

export default function AdminStudentsPage() {
  const {
    studentsQuery,
    createStudent,
    updateStudent,
    deleteStudent,
  } = useAdminStudents();

  const students = Array.isArray(studentsQuery.data) ? studentsQuery.data : [];

  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [search, setSearch] = useState("");
  const [verifiedFilter, setVerifiedFilter] = useState("all");

  const [detailModal, setDetailModal] = useState({
    open: false,
    loading: false,
    student: null,
    enrollments: [],
  });

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const matchesSearch =
        !q ||
        s.name?.toLowerCase().includes(q) ||
        s.email?.toLowerCase().includes(q);
      const matchesVerified =
        verifiedFilter === "all" ||
        (verifiedFilter === "verified" && s.emailVerified) ||
        (verifiedFilter === "unverified" && !s.emailVerified);
      return matchesSearch && matchesVerified;
    });
  }, [students, search, verifiedFilter]);

  const verifiedCount = students.filter((s) => s.emailVerified).length;
  const unverifiedCount = students.length - verifiedCount;
  const totalActiveEnrollments = students.reduce(
    (sum, s) => sum + Number(s.activeEnrollments ?? 0),
    0
  );

  const openDetail = async (student) => {
    setDetailModal({
      open: true,
      loading: true,
      student,
      enrollments: [],
    });
    try {
      const [freshStudent, enrollments] = await Promise.all([
        studentService.getById(student.id),
        studentService.getEnrollments(student.id).catch(() => []),
      ]);
      setDetailModal({
        open: true,
        loading: false,
        student: freshStudent,
        enrollments,
      });
    } catch (err) {
      errorToast(err?.response?.data?.message || "Failed to load student details");
      setDetailModal((prev) => ({ ...prev, loading: false }));
    }
  };

  const handleDelete = async (student) => {
    const res = await confirmAction({
      title: `Delete "${student.name || student.email}"?`,
      text: "This will permanently remove the student and their enrollments.",
      confirmButtonText: "Delete",
    });
    if (res.isConfirmed) {
      deleteStudent.mutate(student.id);
    }
  };

  const exportCsv = () => {
    const headers = ["ID", "Name", "Email", "Verified", "Total Courses", "Active", "Pending"];
    const rows = filteredStudents.map((s) => [
      s.id,
      s.name || "",
      s.email || "",
      s.emailVerified ? "Verified" : "Unverified",
      s.courses ?? 0,
      s.activeEnrollments ?? 0,
      s.pendingEnrollments ?? 0,
    ]);
    const csv = [headers, ...rows]
      .map((row) =>
        row.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "students.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  if (studentsQuery.isLoading) {
    return <div className="p-6 text-sm text-gray-500">Loading students...</div>;
  }

  if (studentsQuery.isError) {
    return (
      <div className="p-6 text-sm text-red-500">
        {studentsQuery.error?.message || "Failed to load students."}
      </div>
    );
  }

  const initialValues = editingStudent
    ? {
        name: editingStudent.name || "",
        email: editingStudent.email || "",
        password: "",
        emailVerified: editingStudent.emailVerified ? "true" : "false",
      }
    : {
        name: "",
        email: "",
        password: "",
        emailVerified: "true",
      };

  const isPending = createStudent.isPending || updateStudent.isPending;

  const stats = [
    { label: "Total Students", value: students.length, color: "text-gray-800" },
    { label: "Verified Accounts", value: verifiedCount, color: "text-emerald-600" },
    { label: "Unverified Accounts", value: unverifiedCount, color: "text-amber-600" },
    { label: "Active Enrollments", value: totalActiveEnrollments, color: "text-indigo-600" },
  ];

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Users size={22} className="text-indigo-600" />
          <div>
            <h1 className="text-xl font-bold text-gray-900">Manage Students</h1>
            <p className="text-xs text-gray-500">
              View, add, update, and remove registered student accounts.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingStudent(null);
            setShowForm(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add New Student
        </button>
      </div>

      {/* Add / Edit Student Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => {
              setShowForm(false);
              setEditingStudent(null);
            }}
          />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <Users size={20} className="text-indigo-600" />
                <h2 className="text-lg font-bold text-gray-800">
                  {editingStudent ? "Edit Student" : "Add New Student"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingStudent(null);
                }}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <Formik
              initialValues={initialValues}
              enableReinitialize
              validationSchema={editingStudent ? editStudentSchema : createStudentSchema}
              onSubmit={(values, { resetForm }) => {
                const payload = {
                  name: values.name.trim(),
                  email: values.email.trim(),
                  emailVerified: values.emailVerified === "true",
                };
                if (values.password) {
                  payload.password = values.password;
                }

                if (editingStudent) {
                  updateStudent.mutate(
                    { id: editingStudent.id, data: payload },
                    {
                      onSuccess: () => {
                        setEditingStudent(null);
                        setShowForm(false);
                      },
                    }
                  );
                } else {
                  createStudent.mutate(payload, {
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
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormInput
                      name="name"
                      label="Full Name"
                      required
                      placeholder="e.g. Rafiq Hasan"
                      icon={UserRound}
                    />

                    <FormInput
                      name="email"
                      label="Email Address"
                      type="email"
                      required
                      placeholder="student@example.com"
                      icon={Mail}
                    />

                    <FormInput
                      name="password"
                      label={editingStudent ? "New Password (Optional)" : "Password"}
                      type="password"
                      required={!editingStudent}
                      placeholder={
                        editingStudent ? "Leave blank to keep current password" : "Minimum 6 characters"
                      }
                      icon={Lock}
                    />

                    <SelectField
                      name="emailVerified"
                      label="Email Verification"
                      required
                      options={[
                        { value: "true", label: "Verified" },
                        { value: "false", label: "Unverified" },
                      ]}
                    />
                  </div>

                  <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setEditingStudent(null);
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
                        ? editingStudent
                          ? "Updating..."
                          : "Creating..."
                        : editingStudent
                          ? "Update Student"
                          : "Create Student"}
                    </button>
                  </div>
                </form>
              )}
            </Formik>
          </div>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl bg-white px-5 py-5 shadow-sm">
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="mt-1.5 text-sm font-semibold text-gray-800">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Table Card */}
      <div className="rounded-xl bg-white p-5 shadow-sm">
        {/* Toolbar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <FormInput
              type="search"
              icon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student name or email..."
              containerClassName="min-w-[220px] flex-1 max-w-md"
              className="h-10 rounded-lg bg-white"
            />

            <SelectField
              value={verifiedFilter}
              onChange={setVerifiedFilter}
              className="min-w-[160px]"
              options={[
                { value: "all", label: "All Verification" },
                { value: "verified", label: "Verified" },
                { value: "unverified", label: "Unverified" },
              ]}
            />
          </div>

          <button
            type="button"
            onClick={exportCsv}
            className="flex items-center gap-2 rounded-lg bg-slate-50 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-slate-100"
          >
            Export
            <FileDown size={16} />
          </button>
        </div>

        <p className="mb-3 text-sm text-gray-500">
          Showing {filteredStudents.length} of {students.length} students
        </p>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-xs font-bold uppercase text-gray-600">
                <th className="px-3 py-3">#</th>
                <th className="px-3 py-3">Student</th>
                <th className="px-3 py-3">Email</th>
                <th className="px-3 py-3">Verification</th>
                <th className="px-3 py-3">Enrollments</th>
                <th className="px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student, index) => (
                  <tr key={student.id || index} className="hover:bg-slate-50">
                    <td className="px-3 py-3.5 font-semibold text-gray-700">
                      {index + 1}
                    </td>

                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                          {(student.name || "S").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">
                            {student.name || "Unknown"}
                          </p>
                          <p className="text-xs text-gray-400">ID #{student.id}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3.5 text-gray-600">
                      {student.email || "—"}
                    </td>

                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          student.emailVerified
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {student.emailVerified && <CheckCircle2 size={12} />}
                        {student.emailVerified ? "Verified" : "Unverified"}
                      </span>
                    </td>

                    <td className="px-3 py-3.5 text-xs text-gray-600">
                      <span className="font-semibold text-gray-800">
                        {student.courses ?? 0} total
                      </span>
                      {" · "}
                      <span className="text-emerald-600">
                        {student.activeEnrollments ?? 0} active
                      </span>
                      {Number(student.pendingEnrollments ?? 0) > 0 && (
                        <>
                          {" · "}
                          <span className="text-amber-600">
                            {student.pendingEnrollments} pending
                          </span>
                        </>
                      )}
                    </td>

                    <td className="px-3 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDetail(student)}
                          className="rounded-lg p-1.5 text-gray-600 hover:bg-slate-100 hover:text-gray-900"
                          aria-label={`View ${student.name}`}
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingStudent(student);
                            setShowForm(true);
                          }}
                          className="rounded-lg p-1.5 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
                          aria-label={`Edit ${student.name}`}
                          title="Edit Student"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(student)}
                          disabled={deleteStudent.isPending}
                          className="rounded-lg p-1.5 text-gray-600 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          aria-label={`Delete ${student.name}`}
                          title="Delete Student"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-gray-500">
                    No students found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Student Detail Modal */}
      {detailModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setDetailModal({ open: false, loading: false, student: null, enrollments: [] })}
          />
          <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck size={20} className="text-indigo-600" />
                <h3 className="text-lg font-bold text-gray-900">Student Details</h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailModal({ open: false, loading: false, student: null, enrollments: [] })}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            {detailModal.loading ? (
              <p className="py-8 text-center text-sm text-gray-500">Loading details...</p>
            ) : detailModal.student ? (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm">
                  <div>
                    <p className="text-xs text-gray-400">Name</p>
                    <p className="font-semibold text-gray-900">{detailModal.student.name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Email</p>
                    <p className="font-semibold text-gray-900">{detailModal.student.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Status</p>
                    <p className="font-semibold text-gray-900">
                      {detailModal.student.emailVerified ? "Verified" : "Unverified"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Student ID</p>
                    <p className="font-semibold text-gray-900">#{detailModal.student.id}</p>
                  </div>
                </div>

                <div>
                  <h4 className="mb-2 text-xs font-bold uppercase text-gray-500">
                    Enrollments ({detailModal.enrollments.length})
                  </h4>
                  {detailModal.enrollments.length === 0 ? (
                    <p className="rounded-lg border border-dashed p-4 text-center text-xs text-gray-400">
                      No course enrollments yet.
                    </p>
                  ) : (
                    <div className="max-h-52 space-y-2 overflow-y-auto">
                      {detailModal.enrollments.map((enr) => (
                        <div
                          key={enr.id}
                          className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs"
                        >
                          <span className="font-semibold text-gray-800">
                            {enr.course?.title || `Course #${enr.course_id}`}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 font-semibold capitalize ${
                              enr.status === "active"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-amber-100 text-amber-700"
                            }`}
                          >
                            {enr.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
