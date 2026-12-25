import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Award,
  Eye,
  Loader2,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useAdminCertificates } from "../../hooks/useCertificates";
import { useAdminStudents } from "../../hooks/admin/useAdminStudents";
import { useAdminCourses } from "../../hooks/admin/useAdminCourses";
import { FormInput, SelectField } from "../../components/ui";
import { confirmAction } from "../../utils/alert";
import CertificatePreview from "../../components/certificate/CertificatePreview";

export function AdminCertificatesPage() {
  const {
    settingsQuery,
    certificatesQuery,
    issueManual,
    updateStatus,
    deleteCertificate,
  } = useAdminCertificates();
  const { studentsQuery } = useAdminStudents();
  const { coursesQuery } = useAdminCourses();

  const certificates = Array.isArray(certificatesQuery.data)
    ? certificatesQuery.data
    : [];
  const students = Array.isArray(studentsQuery.data) ? studentsQuery.data : [];
  const courses = Array.isArray(coursesQuery.data) ? coursesQuery.data : [];
  const template = settingsQuery.data || {};

  const [modalOpen, setModalOpen] = useState(false);
  const [previewCert, setPreviewCert] = useState(null);
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [completionPercent, setCompletionPercent] = useState("100");

  const handleIssue = (e) => {
    e.preventDefault();
    if (!studentId || !courseId) return;
    issueManual.mutate(
      {
        user_id: Number(studentId),
        course_id: Number(courseId),
        completion_percent: Number(completionPercent) || 100,
      },
      {
        onSuccess: () => {
          setModalOpen(false);
          setStudentId("");
          setCourseId("");
          setCompletionPercent("100");
        },
      }
    );
  };

  const handleDelete = async (cert) => {
    const res = await confirmAction({
      title: "Delete certificate?",
      text: `Remove certificate ${cert.certificate_code}?`,
      confirmButtonText: "Delete",
    });
    if (res.isConfirmed) {
      deleteCertificate.mutate(cert.id);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Award size={22} className="text-indigo-600" />
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Manage Certificates
            </h1>
            <p className="text-xs text-gray-500">
              Admin-only control to issue, preview, revoke, or delete student
              certificates.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/admin/automated-certificates"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            <Sparkles size={15} />
            Auto Rules & Format
          </Link>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus size={18} />
            Issue Certificate
          </button>
        </div>
      </div>

      {/* Certificates Table */}
      <div className="rounded-xl bg-white p-5 shadow-sm">
        {certificatesQuery.isLoading ? (
          <div className="flex items-center gap-2 py-8 text-sm text-gray-500">
            <Loader2 size={16} className="animate-spin text-indigo-600" />
            Loading certificates...
          </div>
        ) : certificates.length === 0 ? (
          <p className="py-10 text-center text-sm text-gray-400">
            No certificates issued yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs font-bold uppercase text-gray-600">
                  <th className="px-3 py-3">Certificate ID</th>
                  <th className="px-3 py-3">Student</th>
                  <th className="px-3 py-3">Course</th>
                  <th className="px-3 py-3">Completion</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {certificates.map((cert) => (
                  <tr key={cert.id} className="hover:bg-slate-50">
                    <td className="px-3 py-3.5 font-mono text-xs font-semibold text-gray-700">
                      {cert.certificate_code}
                    </td>
                    <td className="px-3 py-3.5">
                      <p className="font-bold text-gray-900">
                        {cert.student?.name || `Student #${cert.user_id}`}
                      </p>
                      <p className="text-xs text-gray-500">
                        {cert.student?.email || "—"}
                      </p>
                    </td>
                    <td className="px-3 py-3.5 text-gray-800">
                      {cert.course?.title || `Course #${cert.course_id}`}
                    </td>
                    <td className="px-3 py-3.5 font-semibold text-gray-700">
                      {cert.completion_percent}%
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                          cert.status === "issued"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {cert.status}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewCert(cert)}
                          className="rounded-lg p-1.5 text-gray-600 hover:bg-slate-100"
                          title="Preview Certificate"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateStatus.mutate({
                              id: cert.id,
                              status:
                                cert.status === "issued" ? "revoked" : "issued",
                            })
                          }
                          className="rounded-lg p-1.5 text-gray-600 hover:bg-amber-50 hover:text-amber-700"
                          title={
                            cert.status === "issued" ? "Revoke" : "Re-issue"
                          }
                        >
                          <RotateCcw size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cert)}
                          className="rounded-lg p-1.5 text-gray-600 hover:bg-red-50 hover:text-red-600"
                          title="Delete Certificate"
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

      {/* Issue Manual Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setModalOpen(false)}
          />
          <form
            onSubmit={handleIssue}
            className="relative z-10 w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-lg font-bold text-gray-900">
                Issue Manual Certificate
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <SelectField
              label="Student"
              required
              searchable
              searchPlaceholder="Search student..."
              placeholder="Select student"
              value={studentId}
              onChange={setStudentId}
              options={students.map((s) => ({
                value: String(s.id),
                label: `${s.name} (${s.email})`,
              }))}
            />

            <SelectField
              label="Course"
              required
              searchable
              searchPlaceholder="Search course..."
              placeholder="Select course"
              value={courseId}
              onChange={setCourseId}
              options={courses.map((c) => ({
                value: String(c.id),
                label: c.title,
              }))}
            />

            <FormInput
              label="Completion %"
              type="number"
              min={0}
              max={100}
              required
              value={completionPercent}
              onChange={(e) => setCompletionPercent(e.target.value)}
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={issueManual.isPending}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {issueManual.isPending ? "Issuing..." : "Issue Certificate"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Preview Modal */}
      {previewCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setPreviewCert(null)}
          />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between no-print">
              <h3 className="text-base font-bold text-gray-900">
                Certificate Preview
              </h3>
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>
            <CertificatePreview
              template={template}
              studentName={
                previewCert.student?.name || `Student #${previewCert.user_id}`
              }
              courseTitle={
                previewCert.course?.title || `Course #${previewCert.course_id}`
              }
              completionPercent={previewCert.completion_percent}
              certificateCode={previewCert.certificate_code}
              issuedAt={previewCert.issued_at}
              showPrint
            />
          </div>
        </div>
      )}
    </div>
  );
}
