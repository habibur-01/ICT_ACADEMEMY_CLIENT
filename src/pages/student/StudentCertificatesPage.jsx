import { Link } from "react-router-dom";
import { ArrowRight, Award, CheckCircle2, Copy, Loader2, Lock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useStudentCertificates } from "../../hooks/useCertificates";
import CertificatePreview from "../../components/certificate/CertificatePreview";
import { successToast } from "../../utils/alert";

export function StudentCertificatesPage() {
  const { profile } = useAuth();
  const { data, isLoading } = useStudentCertificates();

  const template = data?.template || {};
  const certificates = Array.isArray(data?.certificates) ? data.certificates : [];
  const inProgress = Array.isArray(data?.inProgress) ? data.inProgress : [];

  const copyCode = (code) => {
    if (!code) return;
    navigator.clipboard?.writeText(code);
    successToast("Certificate code copied");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24 text-[var(--mu)]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[var(--pr)]" />
        Loading certificates…
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1026] via-[#1B2559] to-[#312E81] p-6 sm:p-8 text-white shadow-sm no-print">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-amber-400/15 blur-2xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200">
              <Award className="h-3.5 w-3.5" />
              Verified Credentials
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              My Certificates
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100/85 leading-relaxed">
              Complete your enrolled courses to automatically unlock official verifiable certificates with digital signature.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-[11px] text-indigo-100/75">Earned</p>
              <p className="text-xl font-extrabold tabular-nums">
                {certificates.length}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-[11px] text-indigo-100/75">In Progress</p>
              <p className="text-xl font-extrabold tabular-nums">
                {inProgress.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Earned Printable Certificates */}
      {certificates.length > 0 ? (
        <section className="space-y-6">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--tx)] no-print">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            Earned Certificates ({certificates.length})
          </h2>
          {certificates.map((cert) => (
            <div key={cert.id} className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[var(--mu)] no-print">
                <span>
                  Verification ID:{" "}
                  <strong className="font-mono text-[var(--tx)]">
                    {cert.certificate_code}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => copyCode(cert.certificate_code)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-2.5 py-1 font-semibold text-[var(--tx)] hover:bg-[var(--bg)]"
                >
                  <Copy className="h-3 w-3" />
                  Copy ID
                </button>
              </div>
              <CertificatePreview
                template={template}
                studentName={
                  cert.student?.name || profile?.displayName || "Student"
                }
                courseTitle={cert.course?.title || `Course #${cert.course_id}`}
                completionPercent={cert.completion_percent}
                certificateCode={cert.certificate_code}
                issuedAt={cert.issued_at}
                showPrint
              />
            </div>
          ))}
        </section>
      ) : (
        <div className="space-y-3 rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-10 text-center no-print">
          <Lock className="mx-auto h-10 w-10 text-[var(--mu)] opacity-60" />
          <h2 className="text-base font-bold text-[var(--tx)]">
            No certificates unlocked yet
          </h2>
          <p className="mx-auto max-w-md text-sm text-[var(--mu)]">
            Finish {template.min_completion_percent ?? 100}% of your enrolled course lessons or live classes to unlock your completion certificate automatically.
          </p>
          <div className="pt-2">
            <Link
              to="/student/courses"
              className="inline-flex items-center gap-2 rounded-lg bg-[#EE3B2B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#D62F20]"
            >
              Go to My Courses
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      {/* In-Progress Courses */}
      {inProgress.length > 0 && (
        <section className="space-y-4 no-print">
          <h2 className="text-base font-bold text-[var(--tx)]">
            In-Progress Courses ({inProgress.length})
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {inProgress.map((item) => (
              <div
                key={item.course.id}
                className="flex flex-col rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase text-[#EE3B2B]">
                      {(item.course.level || "ICT").toUpperCase()} ·{" "}
                      {item.course.delivery_mode === "live" ? "Live" : "Recorded"}
                    </span>
                    <h3 className="mt-0.5 text-sm font-bold text-[var(--tx)]">
                      {item.course.title}
                    </h3>
                  </div>
                  <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-xs font-extrabold text-indigo-600 dark:text-indigo-300 tabular-nums">
                    {item.percent}%
                  </span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-[var(--mu)]">
                  <span>
                    {item.completedCount} of {item.totalCount}{" "}
                    {item.unit || "lessons"} completed
                  </span>
                  <Link
                    to={`/student/courses/${item.course.id}`}
                    className="inline-flex items-center gap-1 font-semibold text-[#EE3B2B] hover:underline"
                  >
                    Continue <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
