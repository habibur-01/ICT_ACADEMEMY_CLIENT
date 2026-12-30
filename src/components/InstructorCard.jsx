import { Award, BookOpen, GraduationCap, X } from "lucide-react";
import { Link } from "react-router-dom";

const AVATAR_GRADIENTS = [
  "bg-[linear-gradient(135deg,#0f766e,#1d3fd6)]",
  "bg-[linear-gradient(135deg,#1d3fd6,#7a35e8)]",
  "bg-[linear-gradient(135deg,#e5322d,#b4236c)]",
];

export function InstructorCard({ instructor, index = 0, onSelect }) {
  const initial = instructor?.name?.[0]?.toUpperCase() || "T";
  const thumbGrad = AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length];

  return (
    <article
      onClick={() => onSelect?.(instructor)}
      className="c cursor-pointer bg-[var(--cd)] border border-[var(--bd)] rounded-2xl p-[18px] transition-all duration-200 hover:scale-[1.04] hover:shadow-[0_12px_20px_-6px_#e5322d99] flex flex-col text-left"
    >
      <div
        className={`h-[156px] rounded-xl text-white flex flex-col justify-center items-center font-bold mb-3 shadow-[inset_0_-40px_50px_#0003] ${thumbGrad}`}
      >
        {instructor?.photo ? (
          <img
            src={instructor.photo}
            alt={instructor.name}
            className="h-20 w-20 rounded-full object-cover border-2 border-white/70 shadow-md mb-1.5 bg-white"
          />
        ) : (
          <span className="h-20 w-20 rounded-full bg-white/15 border border-white/25 flex items-center justify-center text-3xl font-extrabold mb-1.5">
            {initial}
          </span>
        )}
        <span className="text-xs opacity-90 font-semibold">
          {instructor?.role || "Instructor"}
        </span>
      </div>

      <div>
        <span className="inline-block text-xs bg-[#e5322d1a] text-[var(--pr)] px-[9px] py-[2px] rounded-full font-semibold">
          {instructor?.role || "Instructor"}
        </span>
      </div>

      <h3 className="mt-1.5 mb-0 text-[18px] font-bold text-[var(--tx)]">
        {instructor.name}
      </h3>

      <small className="mt-1 text-[var(--mu)] line-clamp-2">
        {instructor?.expertise || "ICT Faculty & Mentor"}
      </small>

      <div className="mt-auto pt-3 flex justify-between items-center">
        <span className="text-xs font-semibold text-[var(--mu)]">
          ICT Academy
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect?.(instructor);
          }}
          className="bg-[var(--pr)] text-white border-0 rounded-[10px] px-3 py-1.5 text-[13px] font-semibold cursor-pointer hover:opacity-90"
        >
          প্রোফাইল দেখুন
        </button>
      </div>
    </article>
  );
}

export function InstructorDetailModal({ instructor, onClose }) {
  if (!instructor) return null;
  const initial = instructor?.name?.[0]?.toUpperCase() || "T";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs" aria-hidden="true" />
      <div
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/30 text-white hover:bg-black/50 transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex flex-col sm:flex-row gap-5 p-6">
          {instructor?.photo ? (
            <img
              src={instructor.photo}
              alt={instructor.name}
              className="h-36 w-36 rounded-2xl object-cover object-top border border-[var(--bd)] shrink-0 mx-auto sm:mx-0"
            />
          ) : (
            <div className="flex h-36 w-36 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#1d3fd6,#7a35e8)] text-4xl font-extrabold text-white shrink-0 mx-auto sm:mx-0">
              {initial}
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#e5322d1a] px-3 py-0.5 text-xs font-bold text-[var(--pr)]">
              <GraduationCap className="h-3.5 w-3.5" />
              {instructor?.role || "Instructor"}
            </span>
            <h2 className="text-xl font-extrabold text-[var(--tx)]">
              {instructor.name}
            </h2>
            {instructor?.expertise && (
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--tx)]">
                <Award className="h-3.5 w-3.5 text-[var(--pr)] shrink-0" />
                {instructor.expertise}
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-[var(--bd)] px-6 py-4 space-y-3 bg-[var(--bg)]/50">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--mu)]">
              About Instructor
            </p>
            <p className="mt-1 text-sm text-[var(--tx)] leading-relaxed whitespace-pre-line">
              {instructor?.bio ||
                `${instructor.name} is an experienced ICT instructor dedicated to helping students master concepts with clarity and confidence.`}
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--bd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]"
            >
              Close
            </button>
            <Link
              to="/courses"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--pr)] px-4 py-2 text-xs font-bold text-white hover:opacity-90"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Browse Courses
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
