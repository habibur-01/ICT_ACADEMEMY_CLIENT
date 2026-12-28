import { useEffect, useMemo, useState } from "react";
import { Loader2, Megaphone, Search } from "lucide-react";
import { api } from "../../api/client";
import { SelectField } from "../../components/ui";
import { errorToast } from "../../utils/alert";

export function TeacherAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");

  useEffect(() => {
    let active = true;
    api
      .get("/api/teacher/announcements")
      .then((res) => {
        if (!active) return;
        const list = res.data?.data ?? res.data;
        setAnnouncements(Array.isArray(list) ? list : []);
      })
      .catch((err) => {
        if (!active) return;
        setAnnouncements([]);
        errorToast(err?.response?.data?.message || "Failed to load announcements.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return announcements.filter((item) => {
      if (priorityFilter !== "all" && item.priority !== priorityFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title?.toLowerCase().includes(q) ||
        item.message?.toLowerCase().includes(q)
      );
    });
  }, [announcements, search, priorityFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--bd)] pb-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
            Announcements
          </h1>
          <p className="mt-1 text-sm text-[var(--mu)]">
            Official notices and schedule updates published by Admin for instructors.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--mu)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search announcements..."
              className="w-full rounded-xl border border-[var(--bd)] bg-[var(--cd)] py-2 pl-8 pr-3 text-xs text-[var(--tx)] placeholder:text-[var(--mu)] outline-none focus:border-[var(--ac)]"
            />
          </div>
          <SelectField
            value={priorityFilter}
            onChange={setPriorityFilter}
            aria-label="Filter by priority"
            className="min-w-[150px]"
            buttonClassName="py-2 text-xs font-semibold"
            options={[
              { value: "all", label: "All Priorities" },
              { value: "urgent", label: "Urgent" },
              { value: "important", label: "Important" },
              { value: "normal", label: "Normal" },
            ]}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--ac)]" />
          Loading announcements…
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
          <Megaphone className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
          <p className="text-sm font-semibold text-[var(--tx)]">
            {announcements.length === 0 ? "No active announcements" : "No matching announcements"}
          </p>
          <p className="text-xs text-[var(--mu)] mt-1">
            {announcements.length === 0
              ? "Admin notices for instructors will appear here once published."
              : "Try clearing your search or priority filter."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${
                      item.priority === "urgent"
                        ? "border-[var(--pr)]/30 bg-[var(--pr)]/10 text-[var(--pr)]"
                        : item.priority === "important"
                          ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                          : "border-[var(--ac)]/30 bg-[var(--ac)]/10 text-[var(--ac)]"
                    }`}
                  >
                    {item.priority}
                  </span>
                  <span className="text-[11px] font-medium capitalize text-[var(--mu)]">
                    Audience: {item.audience}
                  </span>
                </div>
                <span className="text-[11px] text-[var(--mu)] tabular-nums">
                  {item.created_at || item.createdAt
                    ? new Date(item.created_at || item.createdAt).toLocaleDateString()
                    : "Recent"}
                </span>
              </div>
              <h2 className="text-base font-bold text-[var(--tx)]">{item.title}</h2>
              <p className="text-sm text-[var(--mu)] leading-relaxed whitespace-pre-line">
                {item.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
