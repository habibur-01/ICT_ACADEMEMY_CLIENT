import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  Loader2,
  Send,
  X,
} from "lucide-react";
import { useStudentAssignments } from "../../hooks/useAssignments";
import { FormInput, SelectField } from "../../components/ui";

const toDate = (v) => {
  if (!v) return "No deadline";
  const d = new Date(v);
  return Number.isFinite(d.getTime()) ? d.toISOString().slice(0, 10) : "—";
};

export function StudentAssignmentsPage() {
  const { assignmentsQuery, submitAssignment } = useStudentAssignments();
  const assignments = Array.isArray(assignmentsQuery.data)
    ? assignmentsQuery.data
    : [];

  const [courseFilter, setCourseFilter] = useState("all");
  const [batchFilter, setBatchFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeItem, setActiveItem] = useState(null);
  const [submissionText, setSubmissionText] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");

  const courseOptions = useMemo(() => {
    const map = new Map();
    for (const a of assignments) {
      if (a.course_id && !map.has(a.course_id)) {
        map.set(a.course_id, a.course?.title || `Course #${a.course_id}`);
      }
    }
    return [
      { value: "all", label: "All Courses" },
      ...Array.from(map.entries()).map(([id, title]) => ({
        value: String(id),
        label: title,
      })),
    ];
  }, [assignments]);

  const batchOptions = useMemo(() => {
    const map = new Map();
    for (const a of assignments) {
      if (courseFilter !== "all" && String(a.course_id) !== String(courseFilter)) {
        continue;
      }
      if (a.batch?.id && !map.has(a.batch.id)) {
        map.set(a.batch.id, a.batch.name);
      }
    }
    return [
      { value: "all", label: "All Batches" },
      ...Array.from(map.entries()).map(([id, name]) => ({
        value: String(id),
        label: name,
      })),
    ];
  }, [assignments, courseFilter]);

  const counts = useMemo(() => {
    let pending = 0;
    let submitted = 0;
    let graded = 0;
    for (const a of assignments) {
      const st = a.submission?.status || "pending";
      if (st === "graded") graded += 1;
      else if (st === "submitted") submitted += 1;
      else pending += 1;
    }
    return { all: assignments.length, pending, submitted, graded };
  }, [assignments]);

  const visibleAssignments = useMemo(() => {
    return assignments.filter((a) => {
      if (courseFilter !== "all" && String(a.course_id) !== String(courseFilter)) {
        return false;
      }
      if (batchFilter !== "all" && String(a.batch?.id || "") !== String(batchFilter)) {
        return false;
      }
      const st = a.submission?.status || "pending";
      if (statusFilter !== "all" && st !== statusFilter) return false;
      return true;
    });
  }, [assignments, courseFilter, batchFilter, statusFilter]);

  const openSubmit = (item) => {
    setActiveItem(item);
    setSubmissionText(item.submission?.submission_text || "");
    setAttachmentUrl(item.submission?.attachment_url || "");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!activeItem) return;
    submitAssignment.mutate(
      {
        assignmentId: activeItem.id,
        data: {
          submission_text: submissionText.trim(),
          attachment_url: attachmentUrl.trim(),
        },
      },
      {
        onSuccess: () => {
          setActiveItem(null);
        },
      },
    );
  };

  if (assignmentsQuery.isLoading) {
    return (
      <div className="flex items-center gap-2 py-16 text-sm text-[var(--mu)]">
        <Loader2 className="h-4 w-4 animate-spin text-[var(--pr)]" />
        Loading your assignments...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Gradient Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1026] via-[#1B2559] to-[#312E81] p-6 sm:p-8 text-white shadow-sm">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-indigo-400/20 blur-2xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-indigo-100">
              <FileCheck2 className="h-3.5 w-3.5" />
              Course & Batch Tasks
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Assignments
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100/85 leading-relaxed">
              Track course and batch assignments, submit solutions before deadlines, and review instructor feedback.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-[11px] text-indigo-100/75">Pending</p>
              <p className="text-xl font-extrabold tabular-nums">{counts.pending}</p>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-[11px] text-indigo-100/75">Submitted</p>
              <p className="text-xl font-extrabold tabular-nums">{counts.submitted}</p>
            </div>
            <div className="rounded-xl bg-white/10 px-4 py-2.5 text-center backdrop-blur-xs">
              <p className="text-[11px] text-indigo-100/75">Graded</p>
              <p className="text-xl font-extrabold tabular-nums">{counts.graded}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Course, Batch & Status Filters */}
      {assignments.length > 0 && (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-200/70 dark:bg-[#111834] p-1">
            {["all", "pending", "submitted", "graded"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  statusFilter === st
                    ? "bg-white dark:bg-[#EE3B2B] text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                {st} ({counts[st]})
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <SelectField
              value={courseFilter}
              onChange={(v) => {
                setCourseFilter(v);
                setBatchFilter("all");
              }}
              searchable
              searchPlaceholder="Search course..."
              className="min-w-[200px]"
              options={courseOptions}
            />
            {batchOptions.length > 1 && (
              <SelectField
                value={batchFilter}
                onChange={setBatchFilter}
                className="min-w-[170px]"
                options={batchOptions}
              />
            )}
          </div>
        </div>
      )}

      {visibleAssignments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-12 text-center">
          <FileCheck2 className="mx-auto mb-3 h-8 w-8 text-[var(--mu)]" />
          <p className="text-sm font-semibold text-[var(--tx)]">
            No assignments available
          </p>
          <p className="mt-1 text-xs text-[var(--mu)]">
            Assignments published for your enrolled courses and batches will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visibleAssignments.map((item) => {
            const sub = item.submission;
            const status = sub?.status || "pending";

            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--ac)]">
                      {item.course?.title || `Course #${item.course_id}`}
                      {item.batch?.name ? ` · ${item.batch.name}` : " · All Batches"}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        status === "graded"
                          ? "bg-emerald-100 text-emerald-700"
                          : status === "submitted"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {status === "graded" ? (
                        <CheckCircle2 size={12} />
                      ) : (
                        <Clock size={12} />
                      )}
                      {status}
                    </span>
                  </div>

                  <h2 className="text-base font-bold text-[var(--tx)]">
                    {item.title}
                  </h2>

                  {item.instructions && (
                    <p className="text-xs leading-relaxed text-[var(--mu)]">
                      {item.instructions}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-4 pt-1 text-xs text-[var(--mu)]">
                    <span>Due: {toDate(item.due_date)}</span>
                    <span>Total Marks: {item.total_marks}</span>
                  </div>
                </div>

                {sub?.attachment_url && (
                  <a
                    href={sub.attachment_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:underline"
                  >
                    <ExternalLink size={13} />
                    View Submitted Link
                  </a>
                )}

                {sub?.status === "graded" && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900">
                    <p className="font-bold">
                      Score: {sub.marks_awarded} / {item.total_marks}
                    </p>
                    {sub.feedback && (
                      <p className="mt-1 text-emerald-800">
                        Feedback: {sub.feedback}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-[var(--bd)] pt-3">
                  <span className="text-xs text-[var(--mu)]">
                    {sub
                      ? `Submitted on ${toDate(sub.submitted_at)}`
                      : "Not submitted yet"}
                  </span>

                  {sub?.status !== "graded" && (
                    <button
                      type="button"
                      onClick={() => openSubmit(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#EE3B2B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#D62F20]"
                    >
                      <Send size={13} />
                      {sub ? "Update Submission" : "Submit Assignment"}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Submit Modal */}
      {activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setActiveItem(null)}
          />
          <form
            onSubmit={handleSubmit}
            className="relative z-10 w-full max-w-lg rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--bd)] pb-3">
              <div>
                <h3 className="text-base font-bold text-[var(--tx)]">
                  Submit Assignment
                </h3>
                <p className="text-xs text-[var(--mu)]">{activeItem.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="rounded-lg p-1 text-[var(--mu)] hover:text-[var(--tx)]"
              >
                <X size={18} />
              </button>
            </div>

            <FormInput
              as="textarea"
              label="Your Answer / Notes"
              rows={4}
              value={submissionText}
              onChange={(e) => setSubmissionText(e.target.value)}
              placeholder="Write your solution or summary here..."
            />

            <FormInput
              label="Attachment Link (Google Drive / GitHub / PDF URL)"
              type="url"
              value={attachmentUrl}
              onChange={(e) => setAttachmentUrl(e.target.value)}
              placeholder="https://..."
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="rounded-lg border border-[var(--bd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitAssignment.isPending}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#EE3B2B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#D62F20] disabled:opacity-60"
              >
                <Send size={13} />
                {submitAssignment.isPending ? "Submitting..." : "Submit"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
