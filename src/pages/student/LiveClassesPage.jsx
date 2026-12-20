import { useEffect, useState } from "react";
import { Calendar, Clock, ExternalLink, Loader2, Video } from "lucide-react";
import { DEFAULT_LIVE_CLASSES } from "../../data/catalog";
import { fetchLiveClasses } from "../../services/lmsService";
const TRACKS = [
  "All",
  "SSC",
  "HSC",
  "Admission"
];
export function LiveClassesPage() {
  const [classes, setClasses] = useState(DEFAULT_LIVE_CLASSES);
  const [trackFilter, setTrackFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    fetchLiveClasses().then((custom) => {
      if (active) {
        setClasses([...custom, ...DEFAULT_LIVE_CLASSES]);
      }
    }).catch(() => { }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);
  const visible = trackFilter === "All" ? classes : classes.filter((c) => c.track === trackFilter);
  return <div className="space-y-6">
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Live Classes Schedule
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Join active sessions or view upcoming live workshops added by your instructors.
        </p>
      </div>

      <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#111834] w-fit">
        {TRACKS.map((track) => <button key={track} onClick={() => setTrackFilter(track)} className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${trackFilter === track ? "bg-white dark:bg-[#EE3B2B] text-slate-900 dark:text-white shadow-xs" : "text-slate-600 dark:text-slate-300"}`}>
          {track}
        </button>)}
      </div>
    </div>

    {loading ? <div className="flex items-center justify-center py-16 text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin mr-2 text-[#EE3B2B]" />
      Loading schedule…
    </div> : visible.length === 0 ? <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
      No live classes scheduled for this track yet.
    </div> : <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {visible.map((session) => <div key={session.id} className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-6">
        <div className="flex items-center justify-between text-xs mb-3">
          <span className="font-medium text-slate-500 dark:text-slate-400">
            {session.track} ICT · {session.courseTitle}
          </span>
          <span className={`font-semibold capitalize ${session.status === "live" ? "text-red-600 dark:text-red-400" : session.status === "ended" ? "text-slate-400" : "text-emerald-600 dark:text-emerald-400"}`}>
            {session.status}
          </span>
        </div>

        <h2 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
          {session.title}
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Instructor: {session.instructorName}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            {session.scheduledDate}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" />
            {session.startTime} ({session.durationMinutes} min)
          </span>
        </div>

        <div className="mt-auto pt-5">
          {session.status === "ended" ? <span className="inline-flex items-center gap-2 rounded-lg bg-slate-100 dark:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-500">
            Session Completed
          </span> : <a href={session.meetingUrl || "https://meet.google.com"} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-colors ${session.status === "live" ? "bg-[#EE3B2B] hover:bg-[#D62F20]" : "bg-[#0B1026] dark:bg-indigo-600 hover:bg-[#182246] dark:hover:bg-indigo-700"}`}>
            <Video className="h-4 w-4" />
            {session.status === "live" ? "Join Live Now" : "Open Class Link"}
            <ExternalLink className="h-3.5 w-3.5" />
          </a>}
        </div>
      </div>)}
    </div>}
  </div>;
}
