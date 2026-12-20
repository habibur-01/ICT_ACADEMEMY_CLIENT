import { useState } from "react";
import { useCourses } from "../../hooks/useCourses";
import { CourseCard } from "../../components/CourseCard";

export function CoursesPage() {
  const { data: all = [], isLoading, isError, error } = useCourses();
  const [f, setF] = useState(() => {
    const x = window.flt || "all";
    window.flt = null;
    return x;
  });

  const list = all.filter((c) => f === "all" || c.level === f);

  return (
    <div className="max-w-[1120px] mx-auto px-[18px] pt-[26px] pb-10 home">
      <h2>সব কোর্স</h2>
      <div className="flex gap-2 flex-wrap justify-center mt-[26px] mb-3.5">
        {[
          ["all", "সব"],
          ["ssc", "SSC"],
          ["hsc", "HSC"],
          ["adm", "Admission"],
        ].map(([k, l]) => (
          <button
            key={k}
            className={`px-4 py-[7px] rounded-full border cursor-pointer font-inherit transition-colors ${
              f === k
                ? "bg-[var(--ac)] text-white border-[var(--ac)]"
                : "bg-[var(--cd)] text-[var(--tx)] border-[var(--bd)]"
            }`}
            onClick={() => setF(k)}
          >
            {l}
          </button>
        ))}
      </div>
      {isLoading && <p className="text-[var(--mu)] text-center">কোর্স লোড হচ্ছে...</p>}
      {isError && (
        <p className="text-[var(--pr)] text-sm min-h-[20px] text-center">
          কোর্স লোড করা যায়নি ({error?.message || "Server error"})। সার্ভার চালু আছে কিনা চেক করুন।
        </p>
      )}
      {!isLoading && !isError && !list.length && (
        <p className="text-[var(--mu)] text-center">এই ক্যাটাগরিতে কোনো কোর্স পাওয়া যায়নি।</p>
      )}
      <div className="cg flex flex-wrap justify-center gap-5 mt-[26px]">
        {list.map((c) => (
          <CourseCard key={c.id} c={c} />
        ))}
      </div>
    </div>
  );
}
