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
} from "lucide-react";

const INITIAL_STUDENTS = [
  { id: 1, name: "Rafiq Hasan", email: "rafiq@example.com" },
  { id: 2, name: "Nusrat Jahan", email: "nusrat@example.com" },
  { id: 3, name: "Tanvir Ahmed", email: "tanvir@example.com" },
  { id: 4, name: "Sadia Islam", email: "sadia@example.com" },
];

const INITIAL_COURSES = [
  { id: 101, title: "HSC ICT Complete Course" },
  { id: 102, title: "Web Development Basics" },
  { id: 103, title: "C Programming Mastery" },
];

const INITIAL_ENROLLMENTS = [
  {
    id: 1,
    studentId: 1,
    studentName: "Rafiq Hasan",
    email: "rafiq@example.com",
    courseId: 101,
    courseTitle: "HSC ICT Complete Course",
    status: "active",
    enrolledAt: "2026-12-10",
  },
  {
    id: 2,
    studentId: 2,
    studentName: "Nusrat Jahan",
    email: "nusrat@example.com",
    courseId: 102,
    courseTitle: "Web Development Basics",
    status: "pending",
    enrolledAt: "2026-12-15",
  },
];

export default function AdminEnrollments() {
  const [enrollments, setEnrollments] = useState(INITIAL_ENROLLMENTS);
  const [students] = useState(INITIAL_STUDENTS);
  const [courses] = useState(INITIAL_COURSES);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);

  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [status, setStatus] = useState("active");
  const [error, setError] = useState("");

  const filteredEnrollments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrollments.filter((item) => {
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.studentName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.courseTitle.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [enrollments, search, statusFilter]);

  const activeCount = enrollments.filter((e) => e.status === "active").length;
  const pendingCount = enrollments.filter((e) => e.status === "pending").length;

  const openModal = () => {
    setStudentId("");
    setCourseId("");
    setStatus("active");
    setError("");
    setModalOpen(true);
  };

  const handleEnroll = (e) => {
    e.preventDefault();
    setError("");

    const sId = Number(studentId);
    const cId = Number(courseId);

    if (!sId || !cId) {
      setError("Student ar Course duitai select korun.");
      return;
    }

    const exists = enrollments.some(
      (item) => item.studentId === sId && item.courseId === cId
    );
    if (exists) {
      setError("Ei student already ei course-e enrolled ache.");
      return;
    }

    const student = students.find((s) => s.id === sId);
    const course = courses.find((c) => c.id === cId);

    const newEnrollment = {
      id: Date.now(),
      studentId: sId,
      studentName: student.name,
      email: student.email,
      courseId: cId,
      courseTitle: course.title,
      status,
      enrolledAt: new Date().toISOString().slice(0, 10),
    };

    // TODO: API call -> await api.post("/admin/enrollments", { user_id: sId, course_id: cId, status });
    setEnrollments((prev) => [newEnrollment, ...prev]);
    setModalOpen(false);
  };

  const handleDelete = (id) => {
    // TODO: API call -> await api.delete(`/admin/enrollments/${id}`);
    setEnrollments((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="min-h-full bg-bg p-4 text-text sm:p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-text sm:text-2xl">
            Enrollments
          </h1>
          <p className="text-sm text-muted">
            Student-der course-e enroll korun ebong enrollment manage korun.
          </p>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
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
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-bg px-3 py-2 sm:max-w-sm">
          <Search size={17} className="shrink-0 text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Student, email, ba course search..."
            className="w-full bg-transparent text-sm text-text outline-none placeholder:text-muted"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text outline-none focus:border-accent"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-bg/60 text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-semibold">Student</th>
                <th className="px-4 py-3 font-semibold">Course</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Enrolled Date</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredEnrollments.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-sm text-muted"
                  >
                    Kono enrollment pawa jayni.
                  </td>
                </tr>
              ) : (
                filteredEnrollments.map((item) => (
                  <tr key={item.id} className="transition hover:bg-bg/50">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-text">
                        {item.studentName}
                      </p>
                      <p className="text-xs text-muted">{item.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2 text-text">
                        <BookOpen size={15} className="shrink-0 text-accent" />
                        <span>{item.courseTitle}</span>
                      </div>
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
                      {item.enrolledAt}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        title="Remove enrollment"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-primary/10 hover:text-primary"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Enroll Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card shadow-xl">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <h2 className="text-lg font-bold text-text">Enroll Student</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-muted transition hover:bg-bg hover:text-text"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEnroll} className="space-y-4 p-5">
              {error && (
                <div className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-primary">
                  {error}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-text">
                  Select Student
                </label>
                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full rounded-lg border border-border bg-bg px-3 py-2.5 text-sm text-text outline-none focus:border-accent"
                >
                  <option value="">-- Choose a student --</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-text">
                  Select Course
                </label>
                <select
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="w-full rounded-lg border border-border bg-bg px-3 py-2.5 text-sm text-text outline-none focus:border-accent"
                >
                  <option value="">-- Choose a course --</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-text">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-lg border border-border bg-bg px-3 py-2.5 text-sm text-text outline-none focus:border-accent"
                >
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text transition hover:bg-bg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  Enroll Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}