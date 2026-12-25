import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Award, CheckCircle2, Loader2, Save, Sparkles, Upload, X } from "lucide-react";
import { useAdminCertificates } from "../../hooks/useCertificates";
import { FormInput } from "../../components/ui";
import { pick } from "../../utils/image";
import CertificatePreview from "../../components/certificate/CertificatePreview";

export function AdminAutoCertificatesPage() {
  const {
    settingsQuery,
    eligibleQuery,
    updateSettings,
    issueEligible,
  } = useAdminCertificates();

  const signatureRef = useRef(null);
  const [form, setForm] = useState({
    auto_issue_enabled: true,
    min_completion_percent: "100",
    require_active_enrollment: true,
    academy_name: "ICT Academy",
    certificate_title: "Certificate of Completion",
    subtitle_text: "This is to certify that",
    body_template:
      "has successfully completed the course {course_title} with {completion_percent}% completion.",
    signatory_name: "Director, ICT Academy",
    signatory_title: "Authorized Signatory",
    signature_image: "",
    footer_note: "Verified by ICT Academy LMS",
  });

  useEffect(() => {
    if (settingsQuery.data) {
      const s = settingsQuery.data;
      setForm({
        auto_issue_enabled: Boolean(s.auto_issue_enabled),
        min_completion_percent: String(s.min_completion_percent ?? 100),
        require_active_enrollment: Boolean(s.require_active_enrollment),
        academy_name: s.academy_name || "ICT Academy",
        certificate_title: s.certificate_title || "Certificate of Completion",
        subtitle_text: s.subtitle_text || "This is to certify that",
        body_template:
          s.body_template ||
          "has successfully completed the course {course_title} with {completion_percent}% completion.",
        signatory_name: s.signatory_name || "Director, ICT Academy",
        signatory_title: s.signatory_title || "Authorized Signatory",
        signature_image: s.signature_image || "",
        footer_note: s.footer_note || "",
      });
    }
  }, [settingsQuery.data]);

  const eligible = Array.isArray(eligibleQuery.data) ? eligibleQuery.data : [];

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings.mutate({
      auto_issue_enabled: form.auto_issue_enabled,
      min_completion_percent: Math.min(
        100,
        Math.max(1, Number(form.min_completion_percent) || 100)
      ),
      require_active_enrollment: form.require_active_enrollment,
      academy_name: form.academy_name.trim(),
      certificate_title: form.certificate_title.trim(),
      subtitle_text: form.subtitle_text.trim(),
      body_template: form.body_template.trim(),
      signatory_name: form.signatory_name.trim(),
      signatory_title: form.signatory_title.trim(),
      signature_image: form.signature_image || null,
      footer_note: form.footer_note.trim() || null,
    });
  };

  if (settingsQuery.isLoading) {
    return (
      <div className="flex items-center gap-2 p-6 text-sm text-gray-500">
        <Loader2 size={16} className="animate-spin text-indigo-600" />
        Loading certificate automation settings...
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Sparkles size={22} className="text-indigo-600" />
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Automated Certificates & Format
            </h1>
            <p className="text-xs text-gray-500">
              Configure automatic course-completion rules and customize the
              fixed certificate template text.
            </p>
          </div>
        </div>

        <Link
          to="/admin/certificates"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
        >
          <Award size={15} />
          All Certificates
        </Link>
      </div>

      {/* Rules + Template Form & Live Preview */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-xl bg-white p-6 shadow-sm"
        >
          <h2 className="text-base font-bold text-gray-900">
            1. Completion Rules
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              label="Minimum Completion (%)"
              type="number"
              min={1}
              max={100}
              required
              value={form.min_completion_percent}
              onChange={(e) =>
                setForm({ ...form, min_completion_percent: e.target.value })
              }
            />

            <div className="flex flex-col justify-end space-y-2 pb-1">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-gray-700">
                <input
                  type="checkbox"
                  checked={form.auto_issue_enabled}
                  onChange={(e) =>
                    setForm({ ...form, auto_issue_enabled: e.target.checked })
                  }
                />
                Auto-issue when student completes course
              </label>

              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-gray-700">
                <input
                  type="checkbox"
                  checked={form.require_active_enrollment}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      require_active_enrollment: e.target.checked,
                    })
                  }
                />
                Require active/paid enrollment
              </label>
            </div>
          </div>

          <hr className="border-gray-100" />

          <h2 className="text-base font-bold text-gray-900">
            2. Certificate Format Texts
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormInput
              label="Academy / Organization Name"
              required
              value={form.academy_name}
              onChange={(e) =>
                setForm({ ...form, academy_name: e.target.value })
              }
            />
            <FormInput
              label="Certificate Title"
              required
              value={form.certificate_title}
              onChange={(e) =>
                setForm({ ...form, certificate_title: e.target.value })
              }
            />
            <FormInput
              label="Subtitle (Before Student Name)"
              required
              value={form.subtitle_text}
              onChange={(e) =>
                setForm({ ...form, subtitle_text: e.target.value })
              }
            />
            <FormInput
              label="Signatory Name"
              required
              value={form.signatory_name}
              onChange={(e) =>
                setForm({ ...form, signatory_name: e.target.value })
              }
            />
            <FormInput
              label="Signatory Title"
              required
              value={form.signatory_title}
              onChange={(e) =>
                setForm({ ...form, signatory_title: e.target.value })
              }
            />
            <FormInput
              label="Footer Note (Optional)"
              value={form.footer_note}
              onChange={(e) =>
                setForm({ ...form, footer_note: e.target.value })
              }
            />
          </div>

          <FormInput
            as="textarea"
            label="Body Text Template"
            rows={3}
            required
            value={form.body_template}
            onChange={(e) =>
              setForm({ ...form, body_template: e.target.value })
            }
            helperText="Available placeholders: {course_title} and {completion_percent}"
          />

          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">
              Digital Signature Image (Optional)
            </label>
            <input
              ref={signatureRef}
              type="file"
              accept="image/*"
              hidden
              onChange={pick((img) =>
                setForm((prev) => ({ ...prev, signature_image: img }))
              )}
            />
            {form.signature_image ? (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">
                <img
                  src={form.signature_image}
                  alt="Signature preview"
                  className="h-12 max-w-[180px] object-contain"
                />
                <button
                  type="button"
                  onClick={() => {
                    setForm((prev) => ({ ...prev, signature_image: "" }));
                    if (signatureRef.current) signatureRef.current.value = "";
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <X size={14} />
                  Remove
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => signatureRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-xs font-semibold text-slate-600 hover:border-indigo-400 hover:text-indigo-600"
              >
                <Upload size={16} />
                Upload Digital Signature (PNG with transparent background recommended)
              </button>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={updateSettings.isPending}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
            >
              <Save size={16} />
              {updateSettings.isPending ? "Saving..." : "Save Format & Rules"}
            </button>
          </div>
        </form>

        {/* Live Preview */}
        <div className="space-y-4">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-gray-500">
              Live Certificate Preview
            </h2>
            <CertificatePreview
              template={form}
              studentName="Rafiq Hasan"
              courseTitle="HSC ICT Complete Course"
              completionPercent={100}
              certificateCode="ICT-2026-1-1-DEMO"
            />
          </div>
        </div>
      </div>

      {/* Eligible Students */}
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-gray-900">
              Eligible Students Ready for Certificate ({eligible.length})
            </h2>
            <p className="text-xs text-gray-500">
              Students who met the {form.min_completion_percent}% completion
              threshold and do not have an issued certificate yet.
            </p>
          </div>

          <button
            type="button"
            disabled={eligible.length === 0 || issueEligible.isPending}
            onClick={() => issueEligible.mutate()}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <CheckCircle2 size={16} />
            {issueEligible.isPending
              ? "Issuing..."
              : `Issue All (${eligible.length})`}
          </button>
        </div>

        {eligible.length === 0 ? (
          <p className="rounded-lg border border-dashed border-gray-200 p-8 text-center text-sm text-gray-400">
            No pending eligible enrollments right now.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs font-bold uppercase text-gray-600">
                  <th className="px-3 py-2.5">Student</th>
                  <th className="px-3 py-2.5">Course</th>
                  <th className="px-3 py-2.5">Completion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {eligible.map((item, idx) => (
                  <tr key={`${item.user_id}-${item.course_id}-${idx}`}>
                    <td className="px-3 py-3 font-semibold text-gray-900">
                      {item.student?.name || `Student #${item.user_id}`}
                    </td>
                    <td className="px-3 py-3 text-gray-700">
                      {item.course?.title || `Course #${item.course_id}`}
                    </td>
                    <td className="px-3 py-3 font-semibold text-emerald-600">
                      {item.completion_percent}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
