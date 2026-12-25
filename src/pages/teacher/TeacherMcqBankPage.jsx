import { useState } from "react";
import { CheckCircle2, Loader2, Plus } from "lucide-react";
import { CATALOG_TESTS } from "../../data/catalog";
import { useAuth } from "../../context/AuthContext";
import { createCustomQuestion } from "../../services/lmsService";
import { FormInput, SelectField } from "../../components/ui";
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
      <SelectField
        label="Target Exam"
        labelClassName="text-xs font-medium text-slate-600 dark:text-slate-300"
        searchable
        searchPlaceholder="Search exam..."
        value={testId}
        onChange={setTestId}
        options={CATALOG_TESTS.map((t) => ({
          value: t.id,
          label: `${t.title} (${t.track})`,
        }))}
      />

      <FormInput
        as="textarea"
        label="Question Prompt"
        labelClassName="text-xs font-medium text-slate-600 dark:text-slate-300"
        rows={2}
        required
        maxLength={500}
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Write a clear board-standard MCQ question…"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {options.map((opt, idx) => (
          <FormInput
            key={idx}
            label={`Option ${idx + 1}`}
            labelClassName="text-xs font-medium text-slate-500 dark:text-slate-400"
            type="text"
            required
            maxLength={200}
            value={opt}
            onChange={(e) => handleOptionChange(idx, e.target.value)}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <SelectField
          label="Correct Option"
          labelClassName="text-xs font-medium text-slate-600 dark:text-slate-300"
          value={correctIndex}
          onChange={(val) => setCorrectIndex(Number(val))}
          options={[
            { value: 0, label: "Option 1" },
            { value: 1, label: "Option 2" },
            { value: 2, label: "Option 3" },
            { value: 3, label: "Option 4" },
          ]}
        />
        <FormInput
          label="Explanation"
          labelClassName="text-xs font-medium text-slate-600 dark:text-slate-300"
          type="text"
          maxLength={600}
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          placeholder="Short reason for the correct answer"
        />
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
