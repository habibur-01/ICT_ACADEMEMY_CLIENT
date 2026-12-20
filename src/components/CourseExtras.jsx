import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Download,
  Eye,
  FileCode2,
  FileText,
  X,
} from 'lucide-react';
import {
  COURSE_RESOURCES,
  COURSE_TUTORIALS,
  downloadResourceFile,
} from '../data/learningMaterials';


export function CourseExtras({ courseId }) {
  const [activeTab, setActiveTab] = useState('tutorials');
  const [previewResource, setPreviewResource] = useState(null);

  const tutorials = COURSE_TUTORIALS.filter((t) => t.courseId === courseId);
  const resources = COURSE_RESOURCES.filter((r) => r.courseId === courseId);

  if (tutorials.length === 0 && resources.length === 0) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[var(--bd)]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('tutorials')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${activeTab === 'tutorials'
                ? 'bg-[var(--pr)] text-white'
                : 'text-[var(--mu)] hover:bg-[var(--bg)] hover:text-[var(--tx)]'
              }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Tutorials ({tutorials.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('resources')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${activeTab === 'resources'
                ? 'bg-[var(--ac)] text-white'
                : 'text-[var(--mu)] hover:bg-[var(--bg)] hover:text-[var(--tx)]'
              }`}
          >
            <FileText className="h-3.5 w-3.5" />
            Resources ({resources.length})
          </button>
        </div>

        <Link
          to={`/student/resources?course=${courseId}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ac)] hover:underline"
        >
          View All in Library
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="p-5">
        {activeTab === 'tutorials' ? (
          tutorials.length === 0 ? (
            <p className="text-sm text-[var(--mu)] py-4 text-center">
              No tutorials published for this course yet.
            </p>
          ) : (
            <div className="space-y-4">
              {tutorials.map((tut) => (
                <article
                  key={tut.id}
                  className="rounded-xl border border-[var(--bd)] bg-[var(--bg)] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-[var(--ac)]">{tut.chapter}</p>
                      <h4 className="text-sm font-bold text-[var(--tx)] mt-0.5">{tut.title}</h4>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-[var(--mu)]">
                      <span className="rounded-md border border-[var(--bd)] bg-[var(--cd)] px-2 py-0.5 font-medium text-[var(--tx)]">
                        {tut.level}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="h-3 w-3" />
                        {tut.durationMinutes} min
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-[var(--mu)] leading-relaxed">{tut.description}</p>

                  <ol className="list-decimal list-inside space-y-1.5 text-xs text-[var(--tx)]">
                    {tut.steps.map((step) => (
                      <li key={step} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>

                  {tut.codeExample && (
                    <pre className="overflow-x-auto rounded-lg bg-[var(--hd)] p-3 text-xs font-mono text-emerald-300 leading-relaxed">
                      <code>{tut.codeExample}</code>
                    </pre>
                  )}
                </article>
              ))}
            </div>
          )
        ) : resources.length === 0 ? (
          <p className="text-sm text-[var(--mu)] py-4 text-center">
            No downloadable resources published for this course yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {resources.map((res) => {
              const Icon = res.format === 'Code File' ? FileCode2 : FileText;
              return (
                <div
                  key={res.id}
                  className="rounded-xl border border-[var(--bd)] bg-[var(--bg)] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--ac)]/10 text-[var(--ac)]">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[var(--mu)]">
                        {res.chapter} · {res.format}
                      </p>
                      <h4 className="text-xs font-bold text-[var(--tx)] leading-snug mt-0.5">
                        {res.title}
                      </h4>
                      <p className="text-[11px] text-[var(--mu)] mt-1 tabular-nums">
                        {res.filename} · {res.sizeLabel}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setPreviewResource(res)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-3 py-1.5 text-xs font-semibold text-[var(--tx)] hover:border-[var(--ac)] transition-colors"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadResourceFile(res)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--ok)] hover:opacity-90 px-3 py-1.5 text-xs font-semibold text-white transition-opacity"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {previewResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setPreviewResource(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[var(--bd)]">
              <div className="min-w-0">
                <p className="text-xs text-[var(--mu)]">
                  {previewResource.chapter} · {previewResource.format}
                </p>
                <h3 className="text-sm font-bold text-[var(--tx)] truncate">
                  {previewResource.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewResource(null)}
                aria-label="Close preview"
                className="rounded-lg p-1.5 text-[var(--mu)] hover:bg-[var(--bg)] hover:text-[var(--tx)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 max-h-[60vh] overflow-y-auto">
              <pre className="whitespace-pre-wrap break-words rounded-xl bg-[var(--hd)] p-4 text-xs font-mono text-slate-100 leading-relaxed">
                <code>{previewResource.content}</code>
              </pre>
            </div>
            <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-[var(--bd)] bg-[var(--bg)]">
              <button
                type="button"
                onClick={() => setPreviewResource(null)}
                className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-3.5 py-1.5 text-xs font-semibold text-[var(--tx)]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => downloadResourceFile(previewResource)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ok)] hover:opacity-90 px-4 py-1.5 text-xs font-semibold text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Download {previewResource.filename}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
