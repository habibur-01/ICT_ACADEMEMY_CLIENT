import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, MessageSquare, Send, Trash2 } from "lucide-react";
import { createDoubtTicket, deleteDoubtTicket, fetchMyDoubts, resolveDoubtTicket } from "../../services/lmsService";
import { useAuth } from "../../context/AuthContext";
import { useCourses } from "../../hooks/useCourses";
import { FormInput, SelectField } from "../../components/ui";
import { confirmAction, errorToast, successToast } from "../../utils/alert";

export function DoubtsPage() {
  const { user, isLoading } = useAuth();
  const { data: courses = [] } = useCourses();
  const [searchParams] = useSearchParams();
  const [doubts, setDoubts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [courseId, setCourseId] = useState(searchParams.get("course") ?? "");
  const [chapter, setChapter] = useState(searchParams.get("chapter") ?? "Chapter 3: Number Systems");
  const [question, setQuestion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isLoading || !user) return;
    let active = true;
    fetchMyDoubts()
      .then((list) => {
        if (active) setDoubts(list);
      })
      .catch(() => {
        if (active) setDoubts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isLoading, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    const cleanQ = question.trim();
    if (cleanQ.length < 5) {
      setError("Please write at least 5 characters describing your question.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const created = await createDoubtTicket({
        courseId: courseId || null,
        chapter: chapter.trim() || "General",
        question: cleanQ,
      });
      setDoubts((prev) => [created, ...prev]);
      setQuestion("");
      successToast("Your question has been submitted");
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        "Could not submit your doubt right now. Please try again.";
      setError(msg);
      errorToast(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResolve = async (id) => {
    try {
      const updated = await resolveDoubtTicket(id);
      setDoubts((prev) => prev.map((d) => (d.id === id ? updated : d)));
      successToast("Ticket marked as resolved");
    } catch (err) {
      errorToast(err?.response?.data?.message || "Could not resolve ticket.");
    }
  };

  const handleDelete = async (id) => {
    const res = await confirmAction({
      title: "Delete this question?",
      text: "This support ticket will be permanently removed.",
      confirmButtonText: "Delete",
    });
    if (!res.isConfirmed) return;
    try {
      await deleteDoubtTicket(id);
      setDoubts((prev) => prev.filter((d) => d.id !== id));
      successToast("Ticket deleted");
    } catch (err) {
      errorToast(err?.response?.data?.message || "Could not delete ticket.");
    }
  };
  const visible = filter === "all" ? doubts : doubts.filter((d) => d.status === filter);
  return <div className="space-y-8">
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        24/7 Doubt Desk
      </h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Post questions from any chapter and receive direct explanations from your ICT teachers.
      </p>
    </div>

    {/* Ask Form */}
    <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-6 space-y-4">
      <h2 className="text-base font-bold text-slate-900 dark:text-white">
        Ask a New Question
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <SelectField
          label="Course (Optional)"
          labelClassName="text-xs font-medium text-slate-600 dark:text-slate-300"
          searchable
          searchPlaceholder="Search course..."
          placeholder="General Support"
          value={courseId}
          onChange={setCourseId}
          options={[
            { value: "", label: "General Support" },
            ...courses.map((c) => ({
              value: String(c.id),
              label: c.title,
            })),
          ]}
        />
        <FormInput
          label="Chapter / Topic"
          labelClassName="text-xs font-medium text-slate-600 dark:text-slate-300"
          type="text"
          value={chapter}
          maxLength={80}
          onChange={(e) => setChapter(e.target.value)}
          placeholder="e.g. Chapter 3: De Morgan’s Theorem"
        />
      </div>

      <FormInput
        as="textarea"
        label="Your Question"
        labelClassName="text-xs font-medium text-slate-600 dark:text-slate-300"
        rows={3}
        value={question}
        maxLength={1e3}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Describe what step confused you, or paste a formula / C snippet…"
      />

      {error && <p className="text-xs font-medium text-red-600 dark:text-red-400">{error}</p>}

      <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] disabled:opacity-60 px-5 py-2.5 text-sm font-semibold text-white">
        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        Submit Doubt
      </button>
    </form>

    {/* Filter & Tickets List */}
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          My Questions ({doubts.length})
        </h2>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#111834]">
          {[
            "all",
            "open",
            "answered",
            "resolved"
          ].map((status) => <button key={status} onClick={() => setFilter(status)} className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${filter === status ? "bg-white dark:bg-[#EE3B2B] text-slate-900 dark:text-white shadow-xs" : "text-slate-600 dark:text-slate-300"}`}>
            {status}
          </button>)}
        </div>
      </div>

      {loading ? <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
        <Loader2 className="h-4 w-4 animate-spin text-[#EE3B2B]" />
        Loading your doubts…
      </div> : visible.length === 0 ? <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-10 text-center">
        <MessageSquare className="mx-auto h-9 w-9 text-slate-300 dark:text-slate-600 mb-2" />
        <p className="text-sm text-slate-500 dark:text-slate-400">
          No doubts found in this filter.
        </p>
      </div> : <div className="space-y-4">
        {visible.map((ticket) => <div key={ticket.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 dark:text-slate-400">
              {ticket.courseTitle} · {ticket.chapter}
            </span>
            <div className="flex items-center gap-3">
              <span className={`font-semibold capitalize ${ticket.status === "resolved" ? "text-emerald-600 dark:text-emerald-400" : ticket.status === "answered" ? "text-indigo-600 dark:text-indigo-400" : "text-amber-600 dark:text-amber-400"}`}>
                {ticket.status}
              </span>
              <button onClick={() => handleDelete(ticket.id)} aria-label="Delete doubt" className="text-slate-400 hover:text-red-500">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
            {ticket.question}
          </p>

          {ticket.answer ? <div className="rounded-xl bg-slate-50 dark:bg-[#0E142D] border border-slate-200/80 dark:border-slate-800 p-4 space-y-2">
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Reply from {ticket.answeredByName || "Instructor"}
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
              {ticket.answer}
            </p>
            {ticket.status === "answered" && <button onClick={() => handleResolve(ticket.id)} className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Mark Resolved
            </button>}
          </div> : <p className="text-xs text-slate-500 dark:text-slate-400">
            Waiting for an instructor reply. Teachers see open questions in their Doubt
            Queue.
          </p>}
        </div>)}
      </div>}
    </div>
  </div>;
}
