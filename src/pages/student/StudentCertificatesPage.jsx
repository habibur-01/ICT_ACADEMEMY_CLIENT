import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Award, Loader2, Lock, Printer } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { CATALOG_COURSES } from "../../data/catalog";
import { fetchMyEnrollments } from "../../services/lmsService";
export function StudentCertificatesPage() {
  const { user, profile, authReady } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    fetchMyEnrollments(user.uid).then((list) => {
      if (active) setEnrollments(list);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [authReady, user]);
  if (loading) {
    return <div className="flex items-center justify-center py-24 text-[var(--mu)]">
      <Loader2 className="h-5 w-5 animate-spin mr-2 text-[var(--pr)]" />
      Loading certificates…
    </div>;
  }
  const earned = enrollments.filter((e) => e.progressPercent >= 100);
  const inProgress = enrollments.filter((e) => e.progressPercent < 100);
  const issueDate = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
  return <div className="space-y-8">
    <div className="no-print">
      <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
        My Certificates
      </h1>
      <p className="mt-1 text-sm text-[var(--mu)]">
        Complete 100% of lessons in any enrolled course to unlock your verifiable ICTAcademyyy
        certificate.
      </p>
    </div>

    {/* Earned Printable Certificates */}
    {earned.length > 0 ? <section className="space-y-6">
      <h2 className="text-lg font-bold text-[var(--tx)] no-print">
        Earned Certificates ({earned.length})
      </h2>
      {earned.map((enr) => {
        const certId = `ICT-${enr.track}-${enr.courseId.slice(0, 4).toUpperCase()}-${user?.uid.slice(0, 6).toUpperCase()}`;
        return <div key={enr.id} className="rounded-2xl border-2 border-[var(--ok)] bg-[var(--cd)] p-8 sm:p-12 text-center space-y-4 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--ok)]/15 text-[var(--ok)]">
            <Award className="h-8 w-8" />
          </div>
          <p className="text-xs font-bold tracking-widest uppercase text-[var(--ok)]">
            ICTAcademyyy · Certificate of Completion
          </p>
          <p className="text-sm text-[var(--mu)]">This certifies that</p>
          <h3 className="text-3xl font-extrabold text-[var(--tx)]">
            {profile?.displayName}
          </h3>
          <p className="mx-auto max-w-xl text-sm text-[var(--mu)] leading-relaxed">
            has successfully completed all{" "}
            <strong className="text-[var(--tx)]">{enr.totalLessonsCount} modules</strong> of{" "}
            <strong className="text-[var(--tx)]">{enr.courseTitle}</strong> ({enr.track} ICT
            Track).
          </p>
          <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-xs text-[var(--mu)] tabular-nums">
            <span>Certificate ID: {certId}</span>
            <span>Issued: {issueDate}</span>
          </div>
          <div className="pt-3 no-print">
            <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-lg bg-[var(--ok)] hover:opacity-90 px-5 py-2.5 text-sm font-semibold text-white">
              <Printer className="h-4 w-4" />
              Print / Save PDF
            </button>
          </div>
        </div>;
      })}
    </section> : <div className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-10 text-center space-y-3 no-print">
      <Lock className="mx-auto h-10 w-10 text-[var(--mu)] opacity-60" />
      <h2 className="text-base font-bold text-[var(--tx)]">
        No certificates unlocked yet
      </h2>
      <p className="mx-auto max-w-md text-sm text-[var(--mu)]">
        Finish all lessons inside any enrolled course player to earn and print your completion
        certificate.
      </p>
      <Link to="/student/courses" className="inline-flex items-center gap-2 rounded-lg bg-[var(--pr)] hover:bg-[#c92a25] px-4 py-2.5 text-sm font-semibold text-white">
        Go to My Courses
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>}

    {/* In-Progress Courses */}
    <section className="space-y-4 no-print">
      <h2 className="text-lg font-bold text-[var(--tx)]">
        Progress Toward Certificates
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(inProgress.length > 0 ? inProgress : enrollments.length === 0 ? CATALOG_COURSES.slice(0, 2).map((c) => ({
          id: c.id,
          courseId: c.id,
          courseTitle: c.title,
          track: c.track,
          progressPercent: 0,
          completedLessonsCount: 0,
          totalLessonsCount: c.lessons.length
        })) : []).map((item) => <div key={item.id} className="rounded-xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-[var(--mu)]">
            <span className="font-semibold text-[var(--ac)]">{item.track} ICT</span>
            <span className="tabular-nums font-bold text-[var(--tx)]">
              {item.progressPercent}%
            </span>
          </div>
          <p className="text-sm font-bold text-[var(--tx)]">{item.courseTitle}</p>
          <div className="h-2 w-full rounded-full bg-[var(--bg)] overflow-hidden">
            <div className="h-full rounded-full bg-[var(--pr)] transition-all" style={{ width: `${item.progressPercent}%` }} />
          </div>
          <div className="flex items-center justify-between text-xs text-[var(--mu)]">
            <span className="tabular-nums">
              {item.completedLessonsCount}/{item.totalLessonsCount} lessons
            </span>
            <Link to={`/student/courses/${item.courseId}`} className="font-semibold text-[var(--ac)] hover:underline">
              Continue →
            </Link>
          </div>
        </div>)}
      </div>
    </section>
  </div>;
}
