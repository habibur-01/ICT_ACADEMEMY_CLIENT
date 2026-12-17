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
      <div className="w pg">
        <p className="er">{error.message}</p>
        <Link to="/courses">Back to courses</Link>
      </div>
    );
  if (isLoading || !x || t === null) return <p className="w pg">Loading...</p>;

  return (
    <div className="w pg">
      <h2>{x.title} - MCQ Exam</h2>
      {!r && (
        <div className="timer">
          {Math.floor(t / 60)}:{String(t % 60).padStart(2, "0")}
        </div>
      )}
      {r && (
        <div className="c">
          <h2>
            Score {r.score}/{r.total} -{" "}
            {r.total && (r.score / r.total) * 100 >= x.pass
              ? "Passed 🎉"
              : "Try again"}
          </h2>
        </div>
      )}
      {x.questions.map((q, i) => (
        <div className="c" key={q.id}>
          <b>
            {i + 1}. {q.q}
          </b>
          {q.opts.map((o, k) => (
            <label
              key={k}
              className={
                "opt" +
                (r
                  ? r.answers[q.id] == k
                    ? " ok"
                    : a[q.id] == k
                      ? " no"
                      : ""
                  : "")
              }
            >
              <input
                type="radio"
                disabled={!!r}
                checked={a[q.id] == k}
                onChange={() => sa({ ...a, [q.id]: k })}
              />
              {o}
            </label>
          ))}
        </div>
      ))}
      {submitMutation.error && (
        <p className="er">{submitMutation.error.message}</p>
      )}
      {r ? (
        <button onClick={() => navigate("/dashboard")}>
          Back to dashboard
        </button>
      ) : (
        <button
          disabled={submitMutation.isPending}
          onClick={() => submitMutation.mutate(a)}
        >
          {submitMutation.isPending ? "Submitting..." : "Submit"}
        </button>
      )}
    </div>
  );
}
