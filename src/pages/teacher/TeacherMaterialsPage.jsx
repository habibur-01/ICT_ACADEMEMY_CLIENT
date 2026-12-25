import { useEffect, useMemo, useState } from "react";
import { BookOpen, Download, ExternalLink, FileText, Folder, Loader2 } from "lucide-react";
import { CATALOG_COURSES } from "../../data/catalog";
import { COURSE_RESOURCES, COURSE_TUTORIALS, downloadResourceFile } from "../../data/learningMaterials";
import { fetchCourseLessons } from "../../services/lmsService";
import { SelectField } from "../../components/ui";
export function TeacherMaterialsPage() {
  const [courseFilter, setCourseFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("resources");
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    fetchCourseLessons().then((list) => {
      if (active) setLessons(list);
    }).catch(() => []).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);
  const filteredResources = useMemo(() => COURSE_RESOURCES.filter((r) => courseFilter === "all" || r.courseId === courseFilter), [courseFilter]);
  const filteredTutorials = useMemo(() => COURSE_TUTORIALS.filter((t) => courseFilter === "all" || t.courseId === courseFilter), [courseFilter]);
  const filteredUploaded = useMemo(() => lessons.filter((l) => (courseFilter === "all" || l.courseId === courseFilter) && (l.type === "note" || l.contentUrl)), [lessons, courseFilter]);
  const courseTitleFor = (courseId) => CATALOG_COURSES.find((c) => c.id === courseId)?.title ?? courseId;
  return <div className="space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
          Course Materials
        </h1>
        <p className="mt-1 text-sm text-[var(--mu)]">
          Access downloadable lecture notes, cheat sheets, tutorials, and uploaded lesson attachments.
        </p>
      </div>

      <SelectField
        value={courseFilter}
        onChange={setCourseFilter}
        searchable
        searchPlaceholder="Search course..."
        aria-label="Filter materials by course"
        className="min-w-[210px]"
        buttonClassName="py-2 text-xs font-semibold"
        options={[
          { value: "all", label: "All Courses" },
          ...CATALOG_COURSES.map((c) => ({ value: c.id, label: c.title })),
        ]}
      />
    </div>

    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={() => setActiveTab("resources")} className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${activeTab === "resources" ? "bg-[var(--ac)] text-white" : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"}`}>
        <FileText className="h-3.5 w-3.5" />
        Downloadable Notes ({filteredResources.length})
      </button>
      <button type="button" onClick={() => setActiveTab("tutorials")} className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${activeTab === "tutorials" ? "bg-[var(--ok)] text-white" : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"}`}>
        <BookOpen className="h-3.5 w-3.5" />
        Tutorials ({filteredTutorials.length})
      </button>
      <button type="button" onClick={() => setActiveTab("uploaded")} className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${activeTab === "uploaded" ? "bg-[var(--pr)] text-white" : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"}`}>
        <Folder className="h-3.5 w-3.5" />
        Lesson Links & Notes ({filteredUploaded.length})
      </button>
    </div>

    {activeTab === "resources" && <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {filteredResources.map((res) => <article key={res.id} className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-[var(--ac)]">
            {res.format} · {res.sizeLabel}
          </p>
          <h2 className="mt-1 text-sm font-bold text-[var(--tx)]">{res.title}</h2>
          <p className="mt-1 text-xs text-[var(--mu)]">
            {courseTitleFor(res.courseId)} — {res.chapter}
          </p>
        </div>
        <button type="button" onClick={() => downloadResourceFile(res)} className="inline-flex items-center gap-1.5 shrink-0 rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)]">
          <Download className="h-3.5 w-3.5" />
          Download
        </button>
      </article>)}
    </div>}

    {activeTab === "tutorials" && <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {filteredTutorials.map((tut) => <article key={tut.id} className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-2.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-[var(--ok)]">{tut.level}</span>
          <span className="text-[var(--mu)] tabular-nums">{tut.durationMinutes} min</span>
        </div>
        <h2 className="text-sm font-bold text-[var(--tx)]">{tut.title}</h2>
        <p className="text-xs text-[var(--mu)] leading-relaxed">{tut.description}</p>
        <p className="text-[11px] font-semibold text-[var(--tx)]">
          {courseTitleFor(tut.courseId)} · {tut.chapter}
        </p>
      </article>)}
    </div>}

    {activeTab === "uploaded" && (loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
      <Loader2 className="h-4 w-4 animate-spin text-[var(--ac)]" />
      Loading uploaded materials…
    </div> : filteredUploaded.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center text-sm text-[var(--mu)]">
      No custom lesson notes or links added yet. Add them from Modules & Lessons.
    </div> : <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {filteredUploaded.map((lesson) => <article key={lesson.id} className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-2">
        <p className="text-[11px] font-semibold uppercase text-[var(--pr)]">
          {lesson.type} · {lesson.moduleTitle}
        </p>
        <h2 className="text-sm font-bold text-[var(--tx)]">{lesson.title}</h2>
        <p className="text-xs text-[var(--mu)]">{lesson.summary || "Lesson resource"}</p>
        {lesson.contentUrl && <a href={lesson.contentUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ac)] hover:underline pt-1">
          Open Resource <ExternalLink className="h-3 w-3" />
        </a>}
      </article>)}
    </div>)}
  </div>;
}
