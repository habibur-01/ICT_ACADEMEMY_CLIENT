import { useState } from "react";
import { CheckCircle2, Loader2, Plus } from "lucide-react";
import { CATALOG_TESTS } from "../../data/catalog";
import { useAuth } from "../../context/AuthContext";
import { createCustomQuestion } from "../../services/lmsService";
export function TeacherMcqBankPage() {
  const { user } = useAuth();
  const [testId, setTestId] = useState(CATALOG_TESTS[0].id);
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState([
    "",
    "",
    "",
    ""
  ]);
  const [correctIndex, setCorrectIndex] = useState(0);
  const [explanation, setExplanation] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const handleOptionChange = (idx, value) => {
    setOptions((prev) => {
      const next = [...prev];
      next[idx] = value;
      return next;
    });
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user || !question.trim() || options.some((o) => !o.trim())) return;
    const selectedTest = CATALOG_TESTS.find((t) => t.id === testId) ?? CATALOG_TESTS[0];
    setSaving(true);
    setSavedMsg(false);
    try {
      await createCustomQuestion({
        testId: selectedTest.id,
        track: selectedTest.track,
        question: question.trim(),
        options: options.map((o) => o.trim()),
        correctIndex,
        explanation: explanation.trim() || "Reviewed by instructor.",
        createdById: user.uid
      });
      setQuestion("");
      setOptions([
        "",
        "",
        "",
        ""
      ]);
      setExplanation("");
      setSavedMsg(true);
    } finally {
      setSaving(false);
    }
  };
  return <div className="max-w-3xl space-y-6">
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Add Custom MCQ Question
      </h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        Questions published here are automatically merged into the student timed exam runner.
      </p>
    </div>

    <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-6 space-y-4">
      <div>
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
          Target Exam
        </label>
        <select value={testId} onChange={(e) => setTestId(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#182246] px-3 py-2 text-sm text-slate-900 dark:text-white">
          {CATALOG_TESTS.map((t) => <option key={t.id} value={t.id}>
            {t.title} ({t.track})
          </option>)}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
          Question Prompt
        </label>
        <textarea rows={2} required maxLength={500} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Write a clear board-standard MCQ question…" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#182246] px-3 py-2 text-sm text-slate-900 dark:text-white" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {options.map((opt, idx) => <div key={idx}>
          <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
            Option {idx + 1}
          </label>
          <input type="text" required maxLength={200} value={opt} onChange={(e) => handleOptionChange(idx, e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#182246] px-3 py-2 text-sm text-slate-900 dark:text-white" />
        </div>)}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
            Correct Option
          </label>
          <select value={correctIndex} onChange={(e) => setCorrectIndex(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#182246] px-3 py-2 text-sm text-slate-900 dark:text-white">
            <option value={0}>Option 1</option>
            <option value={1}>Option 2</option>
            <option value={2}>Option 3</option>
            <option value={3}>Option 4</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
            Explanation
          </label>
          <input type="text" maxLength={600} value={explanation} onChange={(e) => setExplanation(e.target.value)} placeholder="Short reason for the correct answer" className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#182246] px-3 py-2 text-sm text-slate-900 dark:text-white" />
        </div>
      </div>

      {savedMsg && <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="h-4 w-4" />
        Question added to exam bank.
      </p>}

      <div>
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 px-5 py-2.5 text-sm font-semibold text-white">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Publish Question
        </button>
      </div>
    </form>
  </div>;
}
