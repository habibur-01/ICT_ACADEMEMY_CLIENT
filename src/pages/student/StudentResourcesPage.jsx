import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Code2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Layers,
  Loader2,
  PlayCircle,
  X,
} from "lucide-react";
import { api } from "../../api/client";
import { SelectField } from "../../components/ui";

const TABS = [
  { key: "all", label: "All", icon: Layers },
  { key: "note", label: "Notes & Slides", icon: FileText },
  { key: "tutorial", label: "Tutorials", icon: PlayCircle },
  { key: "cheatsheet", label: "Cheat Sheets", icon: BookOpen },
  { key: "code", label: "Code & Files", icon: Code2 },
];

const TYPE_LABELS = {
  note: "Note / Slides",
  tutorial: "Tutorial",
  cheatsheet: "Cheat Sheet",
  code: "Code / File",
};

export function StudentResourcesPage() {
  const [courses, setCourses] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [courseFilter, setCourseFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("all");
  const [previewItem, setPreviewItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/api/materials")
      .then((res) => {
        if (!active) return;
        const payload = res.data?.data ?? res.data ?? {};
        setCourses(Array.isArray(payload.courses) ? payload.courses : []);
        setMaterials(Array.isArray(payload.materials) ? payload.materials : []);
      })
      .catch(() => {
        if (active) setError("Could not load study resources right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const courseScoped = useMemo(() => {
    if (courseFilter === "all") return materials;
    return materials.filter((m) => String(m.course_id) === String(courseFilter));
  }, [materials, courseFilter]);

  const visibleMaterials = useMemo(() => {
    if (activeTab === "all") return courseScoped;
    return courseScoped.filter((m) => m.type === activeTab);
  }, [courseScoped, activeTab]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-[var(--mu)]">
        <Loader2 className="h-5 w-5 animate-spin mr-2 text-[var(--pr)]" />
        Loading study resources…
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
            Tutorials & Study Resources
          </h1>
          <p className="mt-1 text-sm text-[var(--mu)]">
            Access lecture notes, class slides, formula cheat sheets, starter files, and guides for your enrolled courses.
          </p>
        </div>

        {courses.length > 0 && (
          <SelectField
            value={courseFilter}
            onChange={setCourseFilter}
            searchable
            searchPlaceholder="Search course..."
            className="min-w-[230px]"
            options={[
              { value: "all", label: "All Enrolled Courses" },
              ...courses.map((c) => ({
                value: String(c.id),
                label: c.title,
              })),
            ]}
          />
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Tab Switcher */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-[var(--bd)]/50 w-fit">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const count =
            tab.key === "all"
              ? courseScoped.length
              : courseScoped.filter((m) => m.type === tab.key).length;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                activeTab === tab.key
                  ? "bg-[var(--cd)] text-[var(--tx)] shadow-xs"
                  : "text-[var(--mu)] hover:text-[var(--tx)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5 text-[var(--pr)]" />
              {tab.label} ({count})
            </button>
          );
        })}
      </div>

      {visibleMaterials.length === 0 ? (
        <div className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-12 text-center">
          <FileText className="mx-auto mb-2 h-8 w-8 text-[var(--mu)]" />
          <p className="text-sm font-semibold text-[var(--tx)]">
            No study materials found
          </p>
          <p className="mt-1 text-xs text-[var(--mu)]">
            {courses.length === 0
              ? "Enroll in a course to access lecture notes, slides, and study guides."
              : "Your instructors have not uploaded materials in this category yet."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {visibleMaterials.map((item) => (
            <article
              key={item.id}
              className="flex flex-col rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[var(--mu)]">
                  {item.course?.title}
                  {item.batch?.name ? ` · ${item.batch.name}` : ""}
                  {item.chapter ? ` · ${item.chapter}` : ""}
                </span>
                <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-bold text-indigo-600 dark:text-indigo-300">
                  {TYPE_LABELS[item.type] || item.type}
                </span>
              </div>

              <div>
                <h2 className="text-lg font-bold text-[var(--tx)]">
                  {item.title}
                </h2>
                {item.description && (
                  <p className="mt-1.5 text-sm text-[var(--mu)] leading-relaxed">
                    {item.description}
                  </p>
                )}
              </div>

              {item.content && (
                <pre className="max-h-32 overflow-hidden rounded-xl bg-slate-950 p-3.5 text-xs text-slate-200 font-mono whitespace-pre-wrap">
                  {item.content}
                </pre>
              )}

              <div className="mt-auto pt-2 flex flex-wrap items-center gap-2.5">
                {item.content && (
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] px-3.5 py-2 text-xs font-semibold text-[var(--tx)] hover:bg-[var(--bg)]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Read Full Guide
                  </button>
                )}
                {item.attachment_data && (
                  <a
                    href={item.attachment_data}
                    download={item.attachment_name || "study-material"}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1026] dark:bg-[#EE3B2B] hover:bg-[#182246] dark:hover:bg-[#D62F20] px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {item.attachment_name || "Download File"}
                  </a>
                )}
                {item.external_url && (
                  <a
                    href={item.external_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open Resource
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Content Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--bd)] px-6 py-4">
              <div>
                <p className="text-xs font-semibold text-[var(--pr)]">
                  {previewItem.course?.title}
                  {previewItem.chapter ? ` · ${previewItem.chapter}` : ""}
                </p>
                <h3 className="text-lg font-bold text-[var(--tx)]">
                  {previewItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-lg p-2 text-[var(--mu)] hover:bg-[var(--bg)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-y-auto p-6 space-y-4">
              {previewItem.description && (
                <p className="text-sm text-[var(--mu)]">
                  {previewItem.description}
                </p>
              )}
              {previewItem.content && (
                <pre className="rounded-xl bg-slate-950 p-4 text-xs text-slate-100 font-mono whitespace-pre-wrap leading-relaxed">
                  {previewItem.content}
                </pre>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
