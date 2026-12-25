import { Link } from "react-router-dom";
import { ArrowRight, Loader2, Lock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useStudentCertificates } from "../../hooks/useCertificates";
import CertificatePreview from "../../components/certificate/CertificatePreview";

export function StudentCertificatesPage() {
  const { profile } = useAuth();
  const { data, isLoading } = useStudentCertificates();

  const template = data?.template || {};
  const certificates = Array.isArray(data?.certificates) ? data.certificates : [];
  const inProgress = Array.isArray(data?.inProgress) ? data.inProgress : [];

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
      <div className="no-print">
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
          My Certificates
        </h1>
        <p className="mt-1 text-sm text-[var(--mu)]">
          Complete your enrolled course to automatically unlock and print your
          verified certificate.
        </p>
      </div>

      {/* Earned Printable Certificates */}
      {certificates.length > 0 ? (
        <section className="space-y-6">
          <h2 className="text-lg font-bold text-[var(--tx)] no-print">
            Earned Certificates ({certificates.length})
          </h2>
          {certificates.map((cert) => (
            <CertificatePreview
              key={cert.id}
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
          ))}
        </section>
      ) : (
        <div className="space-y-3 rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-10 text-center no-print">
          <Lock className="mx-auto h-10 w-10 text-[var(--mu)] opacity-60" />
          <h2 className="text-base font-bold text-[var(--tx)]">
            No certificates unlocked yet
          </h2>
          <p className="mx-auto max-w-md text-sm text-[var(--mu)]">
            Finish the required lessons inside your enrolled course to unlock
            your completion certificate automatically.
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
        <section className="space-y-3 no-print">
          <h2 className="text-base font-bold text-[var(--tx)]">
            In-Progress Courses ({inProgress.length})
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {inProgress.map((item) => (
              <div
                key={item.course.id}
                className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-4 space-y-2"
              >
                <div className="flex items-center justify-between text-sm font-bold text-[var(--tx)]">
                  <span>{item.course.title}</span>
                  <span className="text-xs text-[var(--ac)]">
                    {item.percent}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-all"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
                <p className="text-xs text-[var(--mu)]">
                  {item.completedCount} of {item.totalCount} lessons completed
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
