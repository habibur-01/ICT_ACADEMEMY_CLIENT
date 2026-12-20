import { useState } from "react";
import { Layers, PlayCircle } from "lucide-react";
import { AdminModulesPage } from "../admin/AdminModulesPage";
import { AdminLessonsPage } from "../admin/AdminLessonsPage";
export function TeacherModulesLessonsPage() {
  const [activeTab, setActiveTab] = useState("modules");
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--bd)] pb-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
          Modules & Lessons
        </h1>
        <p className="mt-1 text-sm text-[var(--mu)]">
          Organize course chapters, upload recorded lessons, live session links, and notes.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setActiveTab("modules")} className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${activeTab === "modules" ? "bg-[var(--ac)] text-white" : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"}`}>
          <Layers className="h-3.5 w-3.5" />
          Modules
        </button>
        <button type="button" onClick={() => setActiveTab("lessons")} className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${activeTab === "lessons" ? "bg-[var(--ok)] text-white" : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"}`}>
          <PlayCircle className="h-3.5 w-3.5" />
          Lessons
        </button>
      </div>
    </div>

    {activeTab === "modules" ? <AdminModulesPage /> : <AdminLessonsPage />}
  </div>;
}
