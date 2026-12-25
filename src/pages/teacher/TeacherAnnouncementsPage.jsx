import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Megaphone } from "lucide-react";
import { api } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
export function TeacherAnnouncementsPage() {
  const { profile } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    api.get("/api/teacher/announcements")
      .then((res) => {
        if (!active) return;
        const list = res.data?.data ?? res.data;
        setAnnouncements(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (active) setAnnouncements([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
          Announcements
        </h1>
        <p className="mt-1 text-sm text-[var(--mu)]">
          Official notices and schedule updates shared with instructors and students.
        </p>
      </div>

      {profile?.role === "admin" && <Link to="/admin/announcements" className="rounded-lg bg-[var(--ac)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
        Manage in Admin Console
      </Link>}
    </div>

    {loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
      <Loader2 className="h-4 w-4 animate-spin text-[var(--ac)]" />
      Loading announcements…
    </div> : announcements.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center">
      <Megaphone className="h-8 w-8 text-[var(--mu)] mx-auto mb-2" />
      <p className="text-sm font-semibold text-[var(--tx)]">No active announcements</p>
      <p className="text-xs text-[var(--mu)] mt-1">
        Admin notices for instructors will appear here once published.
      </p>
    </div> : <div className="space-y-3">
      {announcements.map((item) => <article key={item.id} className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold capitalize ${item.priority === "urgent" ? "border-[var(--pr)]/30 bg-[var(--pr)]/10 text-[var(--pr)]" : item.priority === "important" ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400" : "border-[var(--ac)]/30 bg-[var(--ac)]/10 text-[var(--ac)]"}`}>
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
      </article>)}
    </div>}
  </div>;
}
