import { useEffect, useState } from "react";
import { Calendar, Clock, ExternalLink, Loader2, Lock, Video } from "lucide-react";
import { api } from "../../api/client";

const TRACKS = ["All", "SSC", "HSC", "Admission"];

function getSessionTiming(session, now) {
  const startMs = new Date(session.starts_at).getTime();
  const durationMin = Number(session.duration || 60);
  const openMs = startMs - 10 * 60 * 1000;
  const endMs = startMs + durationMin * 60 * 1000;

  if (session.status === "live") {
    return { isJoinable: true, isEnded: false, label: "Join Live Now" };
  }
  if (session.status === "completed" || now > endMs) {
    return { isJoinable: false, isEnded: true, label: "Class Ended" };
  }
  if (session.status === "scheduled" && now >= openMs && now <= endMs) {
    return { isJoinable: true, isEnded: false, label: "Join Meet / Zoom" };
  }
  const timeText = new Date(session.starts_at).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  return { isJoinable: false, isEnded: false, label: `Starts at ${timeText}` };
}

export function LiveClassesPage() {
  const [classes, setClasses] = useState([]);
  const [trackFilter, setTrackFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [joiningId, setJoiningId] = useState(null);
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get("/api/live-classes")
      .then((res) => {
        if (!active) return;
        const list = res.data?.data ?? res.data ?? [];
        setClasses(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (active) setError("Could not load live classes.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleJoin = async (session) => {
    setJoiningId(session.id);
    setError("");
    try {
      const res = await api.post(`/api/live-classes/${session.id}/join`);
      const url = res.data?.data?.zoom_url || session.zoom_url;
      if (url) window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Class link is only active during the scheduled class time.",
      );
    } finally {
      setJoiningId(null);
    }
  };

  const visible =
    trackFilter === "All"
      ? classes
      : classes.filter((c) => {
          const lvl = (c.course?.level || "").toLowerCase();
          if (trackFilter === "Admission") return lvl === "adm" || lvl === "admission";
          return lvl === trackFilter.toLowerCase();
        });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Live Classes Schedule
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            The Join button activates 10 minutes before class time and marks your attendance automatically.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#111834] w-fit">
          {TRACKS.map((track) => (
            <button
              key={track}
              onClick={() => setTrackFilter(track)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                trackFilter === track
                  ? "bg-white dark:bg-[#EE3B2B] text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              {track}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#EE3B2B]" />
          Loading schedule…
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
          No live classes scheduled for your enrolled batches yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visible.map((session) => {
            const timing = getSessionTiming(session, now);
            const instructorName =
              session.course?.instructor?.name ||
              session.course?.teacher ||
              "Instructor";
            const startObj = new Date(session.starts_at);
            return (
              <div
                key={session.id}
                className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-6"
              >
                <div className="flex items-center justify-between text-xs mb-3">
                  <span className="font-medium text-slate-500 dark:text-slate-400">
                    {(session.course?.level || "ICT").toUpperCase()} · {session.course?.title}
                    {session.batch?.name ? ` · ${session.batch.name}` : ""}
                  </span>
                  <span
                    className={`font-semibold capitalize ${
                      timing.isJoinable
                        ? "text-red-600 dark:text-red-400"
                        : timing.isEnded
                          ? "text-slate-400"
                          : "text-emerald-600 dark:text-emerald-400"
                    }`}
                  >
                    {timing.isJoinable ? "Active Now" : timing.isEnded ? "Ended" : session.status}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                  {session.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  Instructor: {instructorName}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    {startObj.toLocaleDateString()}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    {startObj.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} ({session.duration} min)
                  </span>
                </div>

                <div className="mt-auto pt-5">
                  {timing.isJoinable ? (
                    <button
                      onClick={() => handleJoin(session)}
                      disabled={joiningId === session.id}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] disabled:opacity-60 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
                    >
                      {joiningId === session.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Video className="h-4 w-4" />
                      )}
                      {timing.label}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <button
                      disabled
                      className="inline-flex items-center gap-2 rounded-lg bg-slate-100 dark:bg-slate-800 px-4 py-2.5 text-xs font-semibold text-slate-500 cursor-not-allowed"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      {timing.label}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
