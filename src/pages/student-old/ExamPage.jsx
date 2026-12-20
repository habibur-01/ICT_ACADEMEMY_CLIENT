import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../api/client";

export function ExamPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [a, sa] = useState({}),
    [r, sr] = useState(null),
    [t, st] = useState(null);

  const {
    data: x,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["exam", id],
    queryFn: () => api("/exam/" + id),
    retry: false,
  });

  useEffect(() => {
    if (x) st(x.minutes * 60);
  }, [x]);

  const submitMutation = useMutation({
    mutationFn: (answers) => api("/exam/" + id, "POST", { answers }),
    onSuccess: (res) => {
      sr(res);
      queryClient.invalidateQueries({ queryKey: ["my"] });
    },
  });

  useEffect(() => {
    if (!x || r || t === null) return;
    if (t <= 0) {
      if (!submitMutation.isPending) submitMutation.mutate(a);
      return;
    }
    const i = setTimeout(() => st((prev) => prev - 1), 1000);
    return () => clearTimeout(i);
  }, [x, t, r]);

  if (error)
    return (
      <div className="max-w-[1120px] mx-auto px-[18px] pt-[26px] pb-10">
        <p className="text-[var(--pr)] text-sm min-h-[20px]">{error.message}</p>
        <Link className="text-[var(--ac)] font-semibold" to="/courses">
          Back to courses
        </Link>
      </div>
    );
  if (isLoading || !x || t === null)
    return (
      <p className="max-w-[1120px] mx-auto px-[18px] pt-[26px] pb-10">
        Loading...
      </p>
    );

  return (
    <div className="max-w-[1120px] mx-auto px-[18px] pt-[26px] pb-10">
      <h2 className="text-2xl font-bold mb-3">{x.title} - MCQ Exam</h2>
      {!r && (
        <div className="sticky top-[70px] bg-[var(--ac)] text-white inline-block px-3.5 py-1.5 rounded-full font-bold mb-2.5 z-[4]">
          {Math.floor(t / 60)}:{String(t % 60).padStart(2, "0")}
        </div>
      )}
      {r && (
        <div className="bg-[var(--cd)] border border-[var(--bd)] rounded-2xl p-[18px] mb-3">
          <h2 className="text-xl font-bold">
            Score {r.score}/{r.total} -{" "}
            {r.total && (r.score / r.total) * 100 >= x.pass
              ? "Passed 🎉"
              : "Try again"}
          </h2>
        </div>
      )}
      {x.questions.map((q, i) => (
        <div
          className="bg-[var(--cd)] border border-[var(--bd)] rounded-2xl p-[18px] mb-3"
          key={q.id}
        >
          <b className="block mb-1">
            {i + 1}. {q.q}
          </b>
          {q.opts.map((o, k) => {
            const stateCls = r
              ? r.answers[q.id] == k
                ? "bg-[var(--ok)] text-white border-[var(--ok)]"
                : a[q.id] == k
                  ? "bg-[#d63a3a] text-white border-[#d63a3a]"
                  : "border-[var(--bd)]"
              : "border-[var(--bd)]";
            return (
              <label
                key={k}
                className={`flex gap-2 items-center px-3.5 py-[11px] border rounded-[10px] mt-2 cursor-pointer ${stateCls}`}
              >
                <input
                  type="radio"
                  className="w-auto m-0"
                  disabled={!!r}
                  checked={a[q.id] == k}
                  onChange={() => sa({ ...a, [q.id]: k })}
                />
                {o}
              </label>
            );
          })}
        </div>
      ))}
      {submitMutation.error && (
        <p className="text-[var(--pr)] text-sm min-h-[20px]">
          {submitMutation.error.message}
        </p>
      )}
      {r ? (
        <button
          className="bg-[var(--pr)] text-white border-0 rounded-[10px] px-[18px] py-[9px] font-semibold text-[15px] cursor-pointer"
          onClick={() => navigate("/dashboard")}
        >
          Back to dashboard
        </button>
      ) : (
        <button
          className="bg-[var(--pr)] text-white border-0 rounded-[10px] px-[18px] py-[9px] font-semibold text-[15px] cursor-pointer disabled:opacity-60"
          disabled={submitMutation.isPending}
          onClick={() => submitMutation.mutate(a)}
        >
          {submitMutation.isPending ? "Submitting..." : "Submit"}
        </button>
      )}
    </div>
  );
}
