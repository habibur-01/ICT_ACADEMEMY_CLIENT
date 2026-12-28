import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Link2,
  Loader2,
  Radio,
  Users,
  Video,
  X,
} from "lucide-react";
import { api } from "../../api/client";
import { SelectField } from "../../components/ui";
import { errorToast, successToast } from "../../utils/alert";

const STATUS_STYLE = {
  scheduled: "border-[var(--ac)]/30 bg-[var(--ac)]/10 text-[var(--ac)]",
  live: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600",
  completed: "border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)]",
  cancelled: "border-rose-500/30 bg-rose-500/10 text-rose-600",
};

const getErrMsg = (err, fallback) =>
  err?.response?.data?.message || err?.message || fallback;

export function TeacherLiveClassesPage() {
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [courseFilter, setCourseFilter] = useState("all");
  const [batchFilter, setBatchFilter] = useState("all");
  const [busyId, setBusyId] = useState(null);

  const [linkModalClass, setLinkModalClass] = useState(null);
  const [zoomUrl, setZoomUrl] = useState("");
  const [applyToAllUpcoming, setApplyToAllUpcoming] = useState(false);
  const [savingLink, setSavingLink] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [cRes, bRes, lRes] = await Promise.all([
        api.get("/api/teacher/courses"),
        api.get("/api/teacher/batches"),
        api.get("/api/teacher/live-classes"),
      ]);
      const cList = cRes.data?.data ?? cRes.data ?? [];
      const bList = bRes.data?.data ?? bRes.data ?? [];
      const lList = lRes.data?.data ?? lRes.data ?? [];
      setCourses(Array.isArray(cList) ? cList : []);
      setBatches(Array.isArray(bList) ? bList : []);
      setClasses(Array.isArray(lList) ? lList : []);
    } catch (err) {
      errorToast(getErrMsg(err, "Failed to load live class schedules."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const courseBatches = useMemo(() => {
    if (courseFilter === "all") return batches;
    return batches.filter((b) => String(b.course_id) === String(courseFilter));
  }, [batches, courseFilter]);

  const filteredClasses = useMemo(
    () =>
      classes.filter((cls) => {
        if (courseFilter !== "all" && String(cls.course_id) !== String(courseFilter)) {
          return false;
        }
        if (batchFilter !== "all" && String(cls.batch_id) !== String(batchFilter)) {
          return false;
        }
        return true;
      }),
    [classes, courseFilter, batchFilter]
  );

  const openLinkModal = (cls) => {
    setLinkModalClass(cls);
    setZoomUrl(cls.zoom_url || "");
    setApplyToAllUpcoming(false);
  };

  const handleSaveLink = async (e) => {
    e.preventDefault();
    if (!linkModalClass) return;
    const trimmed = zoomUrl.trim();
    if (!trimmed) {
      errorToast("Please enter a valid meeting link.");
      return;
    }
    setSavingLink(true);
    try {
      await api.patch(`/api/teacher/live-classes/${linkModalClass.id}`, {
        zoom_url: trimmed,
        apply_to_all_upcoming: applyToAllUpcoming,
      });
      successToast(
        applyToAllUpcoming
          ? "Meeting link applied to all upcoming classes."
          : "Meeting link updated successfully."
      );
      setLinkModalClass(null);
      await loadData();
    } catch (err) {
      errorToast(getErrMsg(err, "Failed to update meeting link."));
    } finally {
      setSavingLink(false);
    }
  };

  const handleStatusChange = async (cls, nextStatus) => {
    setBusyId(cls.id);
    try {
      const { data } = await api.patch(`/api/teacher/live-classes/${cls.id}`, {
        status: nextStatus,
      });
      const updated = data?.data ?? data;
      setClasses((prev) =>
        prev.map((item) => (item.id === cls.id ? { ...item, ...updated, status: nextStatus } : item))
      );
      successToast(`Class marked as ${nextStatus}.`);
    } catch (err) {
      errorToast(getErrMsg(err, "Failed to update class status."));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--bd)] pb-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
            Live Class Schedule
          </h1>
          <p className="mt-1 text-sm text-[var(--mu)]">
            View schedules managed by Admin, submit your meeting links, and take class attendance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SelectField
            value={courseFilter}
            onChange={(val) => {
              setCourseFilter(val);
              setBatchFilter("all");
            }}
            searchable
            searchPlaceholder="Search course..."
            aria-label="Filter by course"
            className="min-w-[200px]"
            buttonClassName="py-2 text-xs font-semibold"
            options={[
              { value: "all", label: "All Assigned Courses" },
              ...courses.map((c) => ({ value: String(c.id), label: c.title })),
            ]}
          />
          <SelectField
            value={batchFilter}
            onChange={setBatchFilter}
            searchable
            searchPlaceholder="Search batch..."
            aria-label="Filter by batch"
            className="min-w-[170px]"
            buttonClassName="py-2 text-xs font-semibold"
            options={[
              { value: "all", label: "All Batches" },
              ...courseBatches.map((b) => ({ value: String(b.id), label: b.name })),
            ]}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--ac)]" />
          Loading class schedules…
        </div>
      ) : filteredClasses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
          <Video className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[var(--tx)]">No live class schedules found</p>
          <p className="mt-1 text-xs text-[var(--mu)]">
            Schedules added by Admin for your assigned courses and batches will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredClasses.map((cls) => {
            const startDate = new Date(cls.starts_at);
            const hasLink = Boolean(cls.zoom_url && cls.zoom_url.trim());
            const statusClass = STATUS_STYLE[cls.status] || STATUS_STYLE.scheduled;

            return (
              <div
                key={cls.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-4 sm:p-5 transition-colors hover:border-[var(--ac)]/40"
              >
                <div className="space-y-1.5 min-w-[260px] flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${statusClass}`}
                    >
                      {cls.status === "live" && <Radio className="h-3 w-3 animate-pulse" />}
                      {cls.status}
                    </span>
                    <span className="rounded-md bg-[var(--bg)] border border-[var(--bd)] px-2 py-0.5 text-[11px] font-semibold text-[var(--tx)]">
                      {cls.course?.title || "Course"}
                    </span>
                    {cls.batch?.name && (
                      <span className="rounded-md bg-[var(--ac)]/10 px-2 py-0.5 text-[11px] font-semibold text-[var(--ac)]">
                        {cls.batch.name}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-[var(--tx)]">{cls.title}</h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--mu)]">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {startDate.toLocaleDateString(undefined, {
                        weekday: "short",
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {startDate.toLocaleTimeString(undefined, {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      ({cls.duration} min)
                    </span>
                    {hasLink ? (
                      <a
                        href={cls.zoom_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[var(--ac)] hover:underline"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Join Meeting Link
                      </a>
                    ) : (
                      <span className="text-amber-600 font-medium">No meeting link submitted yet</span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openLinkModal(cls)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--ac)]/30 bg-[var(--ac)]/10 px-3 py-2 text-xs font-semibold text-[var(--ac)] hover:bg-[var(--ac)] hover:text-white transition-colors"
                  >
                    <Link2 className="h-3.5 w-3.5" />
                    {hasLink ? "Update Link" : "Submit Link"}
                  </button>

                  {cls.status === "scheduled" && (
                    <button
                      type="button"
                      disabled={busyId === cls.id}
                      onClick={() => handleStatusChange(cls, "live")}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-3 py-2 text-xs font-semibold text-white"
                    >
                      <Radio className="h-3.5 w-3.5" />
                      Start Live
                    </button>
                  )}

                  {cls.status === "live" && (
                    <button
                      type="button"
                      disabled={busyId === cls.id}
                      onClick={() => handleStatusChange(cls, "completed")}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--bg)] hover:bg-[var(--cd)] disabled:opacity-50 px-3 py-2 text-xs font-semibold text-[var(--tx)]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      Complete
                    </button>
                  )}

                  <Link
                    to={`/teacher/live-classes/${cls.id}/attendance`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)]/50"
                  >
                    <Users className="h-3.5 w-3.5" />
                    Attendance
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {linkModalClass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setLinkModalClass(null)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleSaveLink}
            className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--bd)]">
              <div>
                <h3 className="text-base font-bold text-[var(--tx)]">
                  Submit Meeting Link
                </h3>
                <p className="text-xs text-[var(--mu)] mt-0.5 line-clamp-1">
                  {linkModalClass.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLinkModalClass(null)}
                className="p-1 text-[var(--mu)] hover:text-[var(--tx)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--tx)] mb-1">
                  Meeting URL (Google Meet / Zoom)
                </label>
                <input
                  type="url"
                  required
                  value={zoomUrl}
                  onChange={(e) => setZoomUrl(e.target.value)}
                  placeholder="https://meet.google.com/xxx-xxxx-xxx"
                  className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[var(--tx)] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={applyToAllUpcoming}
                  onChange={(e) => setApplyToAllUpcoming(e.target.checked)}
                  className="mt-0.5 rounded border-[var(--bd)]"
                />
                <span>
                  <span className="font-semibold block">
                    Apply to all upcoming classes
                  </span>
                  <span className="text-[var(--mu)]">
                    Use this same meeting link for all upcoming scheduled sessions in{" "}
                    {linkModalClass.batch?.name || linkModalClass.course?.title}.
                  </span>
                </span>
              </label>
            </div>

            <div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[var(--bd)] bg-[var(--bg)]">
              <button
                type="button"
                onClick={() => setLinkModalClass(null)}
                className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingLink}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ac)] hover:opacity-90 disabled:opacity-50 px-4 py-2 text-xs font-semibold text-white"
              >
                {savingLink && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save Meeting Link
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
