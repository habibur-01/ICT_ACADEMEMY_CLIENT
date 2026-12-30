import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useInstructors } from "../hooks/useCourses";
import { InstructorCard, InstructorDetailModal } from "./InstructorCard";

export function TeamSection() {
  const { data: instructors = [] } = useInstructors();
  const [selected, setSelected] = useState(null);
  const featured = instructors.slice(0, 3);

  return (
    <>
      <h2>আমাদের শিক্ষক প্যানেল</h2>
      <p className="sub text-[var(--mu)]">
        অভিজ্ঞ ও যত্নশীল শিক্ষকদের সাথে শিখুন
      </p>

      {featured.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((inst, idx) => (
              <InstructorCard
                key={inst.id}
                index={idx}
                instructor={inst}
                onSelect={setSelected}
              />
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <Link
              to="/instructors"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--bd)] bg-[var(--cd)] px-6 py-3 text-sm font-bold text-[var(--tx)] shadow-xs hover:border-[var(--pr)] hover:text-[var(--pr)] transition-all"
            >
              সব শিক্ষক দেখুন ({instructors.length})
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </>
      )}

      <InstructorDetailModal
        instructor={selected}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
