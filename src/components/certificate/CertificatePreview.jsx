import { Award, Printer } from "lucide-react";

const formatBody = (templateText, courseTitle, completionPercent) => {
  const base =
    templateText ||
    "has successfully completed the course {course_title} with {completion_percent}% completion.";
  return base
    .replace(/\{course_title\}/gi, courseTitle || "Course")
    .replace(/\{completion_percent\}/gi, String(completionPercent ?? 100));
};

export default function CertificatePreview({
  template = {},
  studentName = "Student Name",
  courseTitle = "Course Title",
  completionPercent = 100,
  certificateCode = "ICT-2026-SAMPLE",
  issuedAt,
  showPrint = false,
}) {
  const issueDate = issuedAt
    ? new Date(issuedAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

  return (
    <div className="relative overflow-hidden rounded-2xl border-4 border-double border-indigo-200 bg-white p-8 text-center shadow-sm sm:p-10">
      <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
        <Award className="h-8 w-8" />
      </div>

      <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
        {template.academy_name || "ICT Academy"}
      </p>

      <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        {template.certificate_title || "Certificate of Completion"}
      </h3>

      <p className="mt-4 text-sm text-slate-500">
        {template.subtitle_text || "This is to certify that"}
      </p>

      <p className="mt-2 text-2xl font-extrabold text-indigo-700 sm:text-3xl">
        {studentName}
      </p>

      <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
        {formatBody(template.body_template, courseTitle, completionPercent)}
      </p>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-6 border-t border-slate-100 pt-6 text-left text-xs text-slate-500">
        <div>
          <p className="font-mono font-semibold text-slate-700">
            ID: {certificateCode}
          </p>
          <p className="mt-1">Issued: {issueDate}</p>
        </div>

        <div className="text-right">
          {template.signature_image && (
            <img
              src={template.signature_image}
              alt="Digital signature"
              className="ml-auto mb-1.5 h-12 max-w-[180px] object-contain"
            />
          )}
          <div className="border-t border-slate-300 pt-1.5">
            <p className="font-bold text-slate-800">
              {template.signatory_name || "Director, ICT Academy"}
            </p>
            <p className="text-[11px] text-slate-500">
              {template.signatory_title || "Authorized Signatory"}
            </p>
          </div>
        </div>
      </div>

      {template.footer_note && (
        <p className="mt-4 text-[11px] text-slate-400">{template.footer_note}</p>
      )}

      {showPrint && (
        <div className="mt-5 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Printer className="h-4 w-4" />
            Print / Save PDF
          </button>
        </div>
      )}
    </div>
  );
}
