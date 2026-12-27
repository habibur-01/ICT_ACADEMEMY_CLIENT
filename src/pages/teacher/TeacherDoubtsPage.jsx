import { useEffect, useState } from "react";
import { Loader2, Send } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { api } from "../../api/client";
export function TeacherDoubtsPage() {
  const { user, profile } = useAuth();
  const [doubts, setDoubts] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    api
      .get("/api/teacher/support")
      .then((res) => {
        if (!active) return;
        const list = res.data?.data ?? res.data ?? [];
        setDoubts(Array.isArray(list) ? list : []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  const handleReply = async (ticket) => {
    if (!user || !profile) return;
    const text = (drafts[ticket.id] ?? "").trim();
    if (!text) return;
    setSavingId(ticket.id);
    try {
      await api.patch(`/api/teacher/support/${ticket.id}/reply`, { answer: text });
      setDoubts((prev) => prev.map((d) => d.id === ticket.id ? {
        ...d,
        answer: text,
        answeredById: user.uid,
        answeredByName: profile.displayName,
        status: "answered"
      } : d));
      setDrafts((prev) => ({
        ...prev,
        [ticket.id]: ""
      }));
    } finally {
      setSavingId(null);
    }
  };
  return <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Student Doubt Queue
      </h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Reply to open student questions. Your replies appear immediately in the Student Portal.
      </p>
    </div>

    {loading ? <div className="flex items-center gap-2 py-12 text-sm text-slate-500">
      <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />
      Loading queue…
    </div> : doubts.length === 0 ? <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
      No student doubts have been submitted yet.
    </div> : <div className="space-y-4">
      {doubts.map((ticket) => <div key={ticket.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            <strong className="text-slate-800 dark:text-slate-200">
              {ticket.studentName}
            </strong>{" "}
            · {ticket.courseTitle} · {ticket.chapter}
          </span>
          <span className={`font-semibold capitalize ${ticket.status === "resolved" ? "text-emerald-600 dark:text-emerald-400" : ticket.status === "answered" ? "text-indigo-600 dark:text-indigo-400" : "text-amber-600 dark:text-amber-400"}`}>
            {ticket.status}
          </span>
        </div>

        <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
          {ticket.question}
        </p>

        {ticket.answer && <div className="rounded-lg bg-slate-50 dark:bg-[#0E142D] p-3 text-xs text-slate-700 dark:text-slate-300">
          <strong className="text-emerald-600 dark:text-emerald-400">
            Current answer ({ticket.answeredByName}):
          </strong>{" "}
          {ticket.answer}
        </div>}

        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <input type="text" value={drafts[ticket.id] ?? ""} onChange={(e) => setDrafts((prev) => ({
            ...prev,
            [ticket.id]: e.target.value
          }))} maxLength={2e3} placeholder="Write an answer or explanation…" className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#182246] px-3 py-2 text-sm text-slate-900 dark:text-white" />
          <button onClick={() => handleReply(ticket)} disabled={savingId === ticket.id} className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 px-4 py-2 text-sm font-semibold text-white shrink-0">
            {savingId === ticket.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Post Reply
          </button>
        </div>
      </div>)}
    </div>}
  </div>;
}
