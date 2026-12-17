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
    <div className="w pg home">
      <h2>সব কোর্স</h2>
      <div className="tb">
        {[
          ["all", "সব"],
          ["ssc", "SSC"],
          ["hsc", "HSC"],
          ["adm", "Admission"],
        ].map(([k, l]) => (
          <button
            key={k}
            className={f === k ? "on" : ""}
            onClick={() => setF(k)}
          >
            {l}
          </button>
        ))}
      </div>
      {isLoading && <p className="mu">কোর্স লোড হচ্ছে...</p>}
      {isError && (
        <p className="er">
          কোর্স লোড করা যায়নি ({error?.message || "Server error"})। সার্ভার চালু আছে কিনা চেক করুন।
        </p>
      )}
      {!isLoading && !isError && !list.length && (
        <p className="mu">এই ক্যাটাগরিতে কোনো কোর্স পাওয়া যায়নি।</p>
      )}
      <div className="cg">
        {list.map((c) => (
          <CourseCard key={c.id} c={c} />
        ))}
      </div>
    </div>
  );
}
