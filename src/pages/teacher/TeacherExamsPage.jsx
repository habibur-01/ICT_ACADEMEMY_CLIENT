import { useState } from "react";
import { ClipboardList, HelpCircle } from "lucide-react";
import { AdminExamsPage } from "../admin/AdminExamsPage";
import { TeacherMcqBankPage } from "./TeacherMcqBankPage";
export function TeacherExamsPage() {
  const [activeTab, setActiveTab] = useState("exams");
  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--bd)] pb-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
          Exams & Quizzes
        </h1>
        <p className="mt-1 text-sm text-[var(--mu)]">
          Schedule chapter exams and add timed MCQ questions with explanations to the bank.
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setActiveTab("exams")} className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${activeTab === "exams" ? "bg-[var(--ac)] text-white" : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"}`}>
          <ClipboardList className="h-3.5 w-3.5" />
          Exams
        </button>
        <button type="button" onClick={() => setActiveTab("mcq")} className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${activeTab === "mcq" ? "bg-[var(--pr)] text-white" : "border border-[var(--bd)] bg-[var(--cd)] text-[var(--mu)] hover:text-[var(--tx)]"}`}>
          <HelpCircle className="h-3.5 w-3.5" />
          MCQ Bank
        </button>
      </div>
    </div>

    {activeTab === "exams" ? <AdminExamsPage /> : <TeacherMcqBankPage />}
  </div>;
}
