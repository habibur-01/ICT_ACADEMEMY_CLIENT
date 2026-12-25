import { useMemo, useState } from "react";
import { BookOpen, Download, Eye, FileText, PlayCircle, X } from "lucide-react";
import { CATALOG_COURSES } from "../../data/catalog";
import { COURSE_RESOURCES, COURSE_TUTORIALS, downloadResourceFile } from "../../data/learningMaterials";
import { SelectField } from "../../components/ui";
export function StudentResourcesPage() {
  const [courseFilter, setCourseFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("tutorials");
  const [previewResource, setPreviewResource] = useState(null);
  const tutorials = useMemo(() => {
    if (courseFilter === "all") return COURSE_TUTORIALS;
    return COURSE_TUTORIALS.filter((t) => t.courseId === courseFilter);
  }, [courseFilter]);
  const resources = useMemo(() => {
    if (courseFilter === "all") return COURSE_RESOURCES;
    return COURSE_RESOURCES.filter((r) => r.courseId === courseFilter);
  }, [courseFilter]);
  const getCourseTitle = (id) => CATALOG_COURSES.find((c) => c.id === id)?.title ?? "ICT Course";
  return <div className="space-y-7">
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
          Tutorials & Study Resources
        </h1>
        <p className="mt-1 text-sm text-[var(--mu)]">
          Browse course-wise step-by-step tutorials, formula cheat sheets, HTML/C starter files,
          and revision notes.
        </p>
      </div>

      <SelectField
        value={courseFilter}
        onChange={setCourseFilter}
        searchable
        searchPlaceholder="Search course..."
        className="min-w-[220px]"
        options={[
          { value: "all", label: "All Courses" },
          ...CATALOG_COURSES.map((c) => ({
            value: c.id,
            label: c.title,
          })),
        ]}
      />
    </div>

    {/* Tab Switcher */}
    <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bd)]/50 w-fit">
      <button onClick={() => setActiveTab("tutorials")} className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors ${activeTab === "tutorials" ? "bg-[var(--cd)] text-[var(--tx)] shadow-xs" : "text-[var(--mu)] hover:text-[var(--tx)]"}`}>
        <PlayCircle className="h-4 w-4 text-[var(--pr)]" />
        Tutorials ({tutorials.length})
      </button>
      <button onClick={() => setActiveTab("resources")} className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold transition-colors ${activeTab === "resources" ? "bg-[var(--cd)] text-[var(--tx)] shadow-xs" : "text-[var(--mu)] hover:text-[var(--tx)]"}`}>
        <FileText className="h-4 w-4 text-[var(--ac)]" />
        Resources ({resources.length})
      </button>
    </div>

    {activeTab === "tutorials" ? <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {tutorials.map((tut) => <article key={tut.id} className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--mu)]">
          <span>
            {getCourseTitle(tut.courseId)} · {tut.chapter}
          </span>
          <span className="font-semibold text-[var(--ac)] tabular-nums">
            {tut.level} · {tut.durationMinutes} min
          </span>
        </div>

        <h2 className="text-lg font-bold text-[var(--tx)] leading-snug">{tut.title}</h2>
        <p className="text-sm text-[var(--mu)] leading-relaxed">{tut.description}</p>

        <ol className="space-y-2 text-sm text-[var(--tx)]">
          {tut.steps.map((step, i) => <li key={step} className="flex items-start gap-2.5">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--bg)] border border-[var(--bd)] text-[11px] font-bold text-[var(--ac)] tabular-nums">
              {i + 1}
            </span>
            <span className="leading-relaxed">{step}</span>
          </li>)}
        </ol>

        {tut.codeExample && <pre className="overflow-x-auto rounded-xl bg-[#0b1030] p-4 text-xs font-mono text-emerald-300 leading-relaxed">
          <code>{tut.codeExample}</code>
        </pre>}
      </article>)}
    </div> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {resources.map((res) => <div key={res.id} className="flex flex-col rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5">
        <div className="flex items-center justify-between text-xs text-[var(--mu)]">
          <span className="font-semibold text-[var(--ac)]">{res.format}</span>
          <span className="tabular-nums">{res.sizeLabel}</span>
        </div>

        <h2 className="mt-2.5 text-base font-bold text-[var(--tx)] leading-snug">
          {res.title}
        </h2>
        <p className="mt-1 text-xs text-[var(--mu)]">
          {getCourseTitle(res.courseId)} · {res.chapter}
        </p>

        <div className="mt-auto pt-5 flex items-center gap-2">
          <button onClick={() => setPreviewResource(res)} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--bg)] hover:border-[var(--ac)] px-3 py-2 text-xs font-semibold text-[var(--tx)]">
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>
          <button onClick={() => downloadResourceFile(res)} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--pr)] hover:bg-[#c92a25] px-3 py-2 text-xs font-semibold text-white">
            <Download className="h-3.5 w-3.5" />
            Download
          </button>
        </div>
      </div>)}
    </div>}

    {/* Preview Modal */}
    {previewResource && <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/60" onClick={() => setPreviewResource(null)} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--bd)]">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen className="h-4 w-4 text-[var(--ac)] shrink-0" />
            <h3 className="text-sm font-bold text-[var(--tx)] truncate">
              {previewResource.title}
            </h3>
          </div>
          <button onClick={() => setPreviewResource(null)} aria-label="Close preview" className="p-1 text-[var(--mu)] hover:text-[var(--tx)]">
            <X className="h-5 w-5" />
          </button>
        </div>
        <pre className="max-h-[60vh] overflow-auto bg-[#0b1030] p-6 text-xs font-mono text-slate-100 leading-relaxed whitespace-pre-wrap">
          {previewResource.content}
        </pre>
        <div className="flex items-center justify-between px-6 py-4 border-t border-[var(--bd)]">
          <span className="text-xs text-[var(--mu)]">{previewResource.filename}</span>
          <button onClick={() => downloadResourceFile(previewResource)} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] hover:bg-[#c92a25] px-4 py-2 text-xs font-semibold text-white">
            <Download className="h-3.5 w-3.5" />
            Download File
          </button>
        </div>
      </div>
    </div>}
  </div>;
}
