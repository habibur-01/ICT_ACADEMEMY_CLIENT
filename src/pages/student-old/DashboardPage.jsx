import { Link, useNavigate } from "react-router-dom";
import { useMyCourses } from "../../hooks/useCourses";

export function DashboardPage() {
  const navigate = useNavigate();
  const { data: mine, isLoading } = useMyCourses();

  if (isLoading)
    return (
      <p className="max-w-[1120px] mx-auto px-[18px] py-8 text-[#5c6482]">
        Loading...
      </p>
    );

  return (
    <div className="max-w-[1120px] mx-auto px-[18px] py-8">
      <h2 className="text-2xl font-bold mb-4">My courses</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {mine?.courses?.map((c) => (
          <div
            className="bg-white dark:bg-[#171b31] border border-[#e2e5f0] dark:border-[#283052] rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-xs"
            key={c.id}
          >
            <h3 className="text-lg font-bold m-0">{c.title}</h3>
            <button
              className="bg-[#e5322d] text-white font-semibold px-4 py-2 rounded-xl border-0 cursor-pointer hover:opacity-90 transition-opacity self-start"
              onClick={() => navigate("/exam/" + c.id)}
            >
              Take MCQ exam
            </button>
          </div>
        ))}
      </div>
      {!mine?.courses?.length && (
        <p className="text-[#5c6482] dark:text-[#9aa2c4] mb-8">
          No courses yet.{" "}
          <Link
            className="text-[#1d3fd6] dark:text-[#7a90ff] font-semibold"
            to="/courses"
          >
            Browse courses
          </Link>
        </p>
      )}
      <h2 className="text-2xl font-bold mb-3">Exam results</h2>
      <div className="overflow-x-auto bg-white dark:bg-[#171b31] border border-[#e2e5f0] dark:border-[#283052] rounded-2xl">
        <table className="w-full text-left border-collapse">
          <tbody>
            {mine?.results?.map((r) => (
              <tr
                key={r.id}
                className="border-b last:border-b-0 border-[#e2e5f0] dark:border-[#283052]"
              >
                <td className="px-4 py-3 font-medium">{r.title}</td>
                <td className="px-4 py-3 font-semibold text-[#16a05f]">
                  {r.score}/{r.total}
                </td>
                <td className="px-4 py-3 text-sm text-[#5c6482] dark:text-[#9aa2c4]">
                  {r.at}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
