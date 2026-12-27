import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Code2,
  Download,
  ExternalLink,
  FileText,
  Layers,
  Loader2,
  Paperclip,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { api } from "../../api/client";
import { FormInput, SelectField } from "../../components/ui";
import { errorToast, successToast } from "../../utils/alert";

const TYPE_OPTIONS = [
  { value: "note", label: "Lecture Note / Slides" },
  { value: "tutorial", label: "Step-by-Step Tutorial" },
  { value: "cheatsheet", label: "Cheat Sheet / Formulas" },
  { value: "code", label: "Starter Code / File" },
];

const TYPE_LABELS = {
  note: "Note / Slides",
  tutorial: "Tutorial",
  cheatsheet: "Cheat Sheet",
  code: "Code / File",
};

export function TeacherMaterialsPage() {
  const [courses, setCourses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [courseFilter, setCourseFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const [courseId, setCourseId] = useState("");
  const [batchId, setBatchId] = useState("all_assigned");
  const [type, setType] = useState("note");
  const [title, setTitle] = useState("");
  const [chapter, setChapter] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get("/api/teacher/courses"),
      api.get("/api/teacher/batches"),
      api.get("/api/teacher/materials"),
    ])
      .then(([cRes, bRes, mRes]) => {
        if (!active) return;
        const cList = cRes.data?.data ?? cRes.data ?? [];
        const bList = bRes.data?.data ?? bRes.data ?? [];
        const mList = mRes.data?.data ?? mRes.data ?? [];
        const arrC = Array.isArray(cList) ? cList : [];
        setCourses(arrC);
        setBatches(Array.isArray(bList) ? bList : []);
        setMaterials(Array.isArray(mList) ? mList : []);
        if (arrC.length > 0) setCourseId(String(arrC[0].id));
      })
      .catch(() => {
        if (active) errorToast("Failed to load study materials.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const courseBatches = useMemo(
    () => batches.filter((b) => String(b.course_id) === String(courseId)),
    [batches, courseId],
  );

  useEffect(() => {
    if (
      batchId &&
      batchId !== "all_assigned" &&
      !courseBatches.some((b) => String(b.id) === String(batchId))
    ) {
      setBatchId("all_assigned");
    }
  }, [courseBatches, batchId]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      errorToast("File size must be under 2 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setAttachment({ name: file.name, data: reader.result });
    };
    reader.readAsDataURL(file);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!courseId || !title.trim()) return;
    setSaving(true);
    try {
      const payload = {
        course_id: Number(courseId),
        type,
        title: title.trim(),
        chapter: chapter.trim() || null,
        description: description.trim() || null,
        content: content.trim() || null,
        external_url: externalUrl.trim() || null,
        attachment_name: attachment?.name || null,
        attachment_data: attachment?.data || null,
      };
      if (batchId === "all_assigned") {
        if (courseBatches.length > 0) {
          payload.batch_ids = courseBatches.map((b) => b.id);
        } else {
          payload.batch_id = null;
        }
      } else {
        payload.batch_id = batchId ? Number(batchId) : null;
      }

      const res = await api.post("/api/teacher/materials", payload);
      const created = res.data?.data ?? res.data;
      if (Array.isArray(created)) {
        setMaterials((prev) => [...created, ...prev]);
      } else if (created) {
        setMaterials((prev) => [created, ...prev]);
      }
      setTitle("");
      setChapter("");
      setDescription("");
      setContent("");
      setExternalUrl("");
      setAttachment(null);
      if (fileRef.current) fileRef.current.value = "";
      successToast("Study material published");
    } catch (err) {
      errorToast(err?.response?.data?.message || "Failed to publish material.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/teacher/materials/${id}`);
      setMaterials((prev) => prev.filter((m) => m.id !== id));
      successToast("Material deleted");
    } catch (err) {
      errorToast(err?.response?.data?.message || "Failed to delete material.");
    }
  };

  const visibleMaterials = useMemo(
    () =>
      courseFilter === "all"
        ? materials
        : materials.filter((m) => String(m.course_id) === String(courseFilter)),
    [materials, courseFilter],
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
            Course Materials & Tutorials
          </h1>
          <p className="mt-1 text-sm text-[var(--mu)]">
            Upload class slides, PDF notes, cheat sheets, starter code, and tutorials for your students.
          </p>
        </div>

        <SelectField
          value={courseFilter}
          onChange={setCourseFilter}
          searchable
          searchPlaceholder="Filter by course..."
          className="min-w-[220px]"
          options={[
            { value: "all", label: "All Courses" },
            ...courses.map((c) => ({ value: String(c.id), label: c.title })),
          ]}
        />
      </div>

      {/* Upload Form */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-6 space-y-4"
      >
        <h2 className="text-base font-bold text-[var(--tx)]">
          Publish New Study Material
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SelectField
            label="Course"
            value={courseId}
            onChange={setCourseId}
            searchable
            searchPlaceholder="Search course..."
            options={courses.map((c) => ({
              value: String(c.id),
              label: c.title,
            }))}
          />
          <SelectField
            label="Target Batch"
            value={batchId}
            onChange={setBatchId}
            options={[
              {
                value: "all_assigned",
                label: `All My Assigned Batches (${courseBatches.length})`,
              },
              ...courseBatches.map((b) => ({
                value: String(b.id),
                label: b.code ? `${b.name} (${b.code})` : b.name,
              })),
            ]}
          />
          <SelectField
            label="Material Type"
            value={type}
            onChange={setType}
            options={TYPE_OPTIONS}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Chapter 3 Logic Gates Truth Table PDF"
          />
          <FormInput
            label="Chapter / Topic (Optional)"
            value={chapter}
            onChange={(e) => setChapter(e.target.value)}
            placeholder="e.g. Chapter 3: Digital Devices"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormInput
            label="Short Description (Optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief summary of this note or guide"
          />
          <FormInput
            label="External Drive / Resource Link (Optional)"
            type="url"
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
            placeholder="https://drive.google.com/..."
          />
        </div>

        <FormInput
          as="textarea"
          rows={3}
          label="Written Guide / Formula / Code Snippet (Optional)"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Paste formulas, step-by-step instructions, or starter code..."
        />

        <input ref={fileRef} type="file" hidden onChange={handleFileChange} />

        {attachment && (
          <div className="flex items-center justify-between rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-xs">
            <span className="flex items-center gap-2 font-medium text-[var(--tx)]">
              <FileText className="h-4 w-4 text-indigo-600" />
              {attachment.name}
            </span>
            <button
              type="button"
              onClick={() => {
                setAttachment(null);
                if (fileRef.current) fileRef.current.value = "";
              }}
              className="text-red-500 hover:text-red-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-4 py-2 text-xs font-semibold text-[var(--tx)] hover:border-indigo-400"
          >
            <Paperclip className="h-4 w-4" />
            Attach File (PDF, HTML, C, ZIP - Max 2MB)
          </button>

          <button
            type="submit"
            disabled={saving || !courseId}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 px-5 py-2.5 text-xs font-semibold text-white"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Publish Material
          </button>
        </div>
      </form>

      {/* Published List */}
      {loading ? (
        <div className="flex items-center gap-2 py-8 text-sm text-[var(--mu)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--ac)]" />
          Loading materials…
        </div>
      ) : visibleMaterials.length === 0 ? (
        <div className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-10 text-center text-sm text-[var(--mu)]">
          No study materials published yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleMaterials.map((item) => (
            <article
              key={item.id}
              className="flex flex-col rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                    <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-indigo-600 dark:text-indigo-300">
                      {TYPE_LABELS[item.type] || item.type}
                    </span>
                    <span className="text-[var(--mu)]">
                      {item.course?.title}
                      {item.batch?.name ? ` · ${item.batch.name}` : ""}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[var(--tx)]">
                    {item.title}
                  </h3>
                  {item.chapter && (
                    <p className="text-xs text-[var(--mu)]">{item.chapter}</p>
                  )}
                </div>

                <button
                  onClick={() => handleDelete(item.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:text-red-600"
                  title="Delete material"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {item.description && (
                <p className="text-xs text-[var(--mu)]">{item.description}</p>
              )}

              <div className="mt-auto pt-2 flex flex-wrap items-center gap-2">
                {item.attachment_data && (
                  <a
                    href={item.attachment_data}
                    download={item.attachment_name || "material"}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--bd)] px-3 py-1.5 text-xs font-semibold text-[var(--tx)] hover:bg-[var(--bg)]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {item.attachment_name || "Download"}
                  </a>
                )}
                {item.external_url && (
                  <a
                    href={item.external_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open Link
                  </a>
                )}
                {item.content && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                    {item.type === "code" ? (
                      <Code2 className="h-3.5 w-3.5" />
                    ) : item.type === "tutorial" ? (
                      <BookOpen className="h-3.5 w-3.5" />
                    ) : (
                      <Layers className="h-3.5 w-3.5" />
                    )}
                    Includes guide/snippet
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
