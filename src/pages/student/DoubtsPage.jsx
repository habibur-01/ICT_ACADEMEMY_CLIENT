import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  createDoubtTicket,
  deleteDoubtTicket,
  fetchMyDoubts,
  resolveDoubtTicket,
} from "../../services/lmsService";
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
  const [chapter, setChapter] = useState(
    searchParams.get("chapter") ?? "Chapter 3: Number Systems",
  );
  const [question, setQuestion] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isLoading || !user) return;
    let active = true;
    fetchMyDoubts()
      .then((list) => {
        if (active) setDoubts(Array.isArray(list) ? list : []);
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

  const counts = useMemo(() => {
    const open = doubts.filter((d) => d.status === "open").length;
    const answered = doubts.filter((d) => d.status === "answered").length;
    const resolved = doubts.filter((d) => d.status === "resolved").length;
    return { all: doubts.length, open, answered, resolved };
  }, [doubts]);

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

  const visible =
    filter === "all" ? doubts : doubts.filter((d) => d.status === filter);

  return (
    <div className="space-y-6">
      {/* Gradient Hero Cover */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1026] via-[#1B2559] to-[#312E81] p-6 sm:p-8 text-white shadow-sm">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-indigo-400/20 blur-2xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-100">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              24/7 Academic Support
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Doubt Desk
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100/85 leading-relaxed">
              Stuck on a Boolean simplification, C loop, or SQL query? Post your question and get direct explanations from your ICT instructors.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-[11px] text-indigo-100/75">Open</p>
              <p className="text-xl font-extrabold tabular-nums">{counts.open}</p>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-[11px] text-indigo-100/75">Answered</p>
              <p className="text-xl font-extrabold tabular-nums">
                {counts.answered}
              </p>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-[11px] text-indigo-100/75">Resolved</p>
              <p className="text-xl font-extrabold tabular-nums">
                {counts.resolved}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        {/* Left: Ask Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5 sm:p-6 space-y-4 lg:sticky lg:top-6"
        >
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-[#EE3B2B]" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Ask a New Question
            </h2>
          </div>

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

          <FormInput
            as="textarea"
            label="Your Question"
            labelClassName="text-xs font-medium text-slate-600 dark:text-slate-300"
            rows={4}
            value={question}
            maxLength={1000}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Describe what step confused you, or paste a formula / C snippet…"
          />

          {error && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#EE3B2B] hover:bg-[#D62F20] disabled:opacity-60 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Submit Doubt
          </button>
        </form>

        {/* Right: Filter & Tickets List */}
        <div className="space-y-4 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              My Questions ({doubts.length})
            </h2>
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#111834]">
              {["all", "open", "answered", "resolved"].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                    filter === status
                      ? "bg-white dark:bg-[#EE3B2B] text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {status} ({counts[status]})
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 py-12 text-sm text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin text-[#EE3B2B]" />
              Loading your doubts…
            </div>
          ) : visible.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-12 text-center">
              <MessageSquare className="mx-auto h-9 w-9 text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                No doubts found in this filter
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Submit a question on the left and your instructor will reply here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {visible.map((ticket) => (
                <div
                  key={ticket.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5 space-y-3 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-500 dark:text-slate-400">
                      {ticket.courseTitle || "General Support"} ·{" "}
                      {ticket.chapter || "General"}
                    </span>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                          ticket.status === "resolved"
                            ? "bg-emerald-50 text-emerald-700"
                            : ticket.status === "answered"
                              ? "bg-indigo-50 text-indigo-700"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {ticket.status === "resolved" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {ticket.status}
                      </span>
                      <button
                        onClick={() => handleDelete(ticket.id)}
                        aria-label="Delete doubt"
                        className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed whitespace-pre-wrap">
                    {ticket.question}
                  </p>

                  {ticket.answer ? (
                    <div className="rounded-xl bg-slate-50 dark:bg-[#0E142D] border border-slate-200/80 dark:border-slate-800 p-4 space-y-2">
                      <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        Reply from {ticket.answeredByName || "Instructor"}
                      </p>
                      <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                        {ticket.answer}
                      </p>
                      {ticket.status === "answered" && (
                        <button
                          onClick={() => handleResolve(ticket.id)}
                          className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Mark Resolved
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Waiting for an instructor reply. Teachers see open questions in their Doubt Queue.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
