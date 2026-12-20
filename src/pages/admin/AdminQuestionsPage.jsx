import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { CATALOG_TESTS } from "../../data/catalog";
import { useAuth } from "../../context/AuthContext";
import { createCustomQuestion, deleteCustomQuestion, fetchCustomQuestions, fetchManagedExams, updateCustomQuestion } from "../../services/lmsService";
const DEFAULT_FORM = {
	testId: CATALOG_TESTS[0].id,
	track: CATALOG_TESTS[0].track,
	question: "",
	opt0: "",
	opt1: "",
	opt2: "",
	opt3: "",
	correctIndex: "0",
	explanation: ""
};
export function AdminQuestionsPage() {
	const { user } = useAuth();
	const [questions, setQuestions] = useState([]);
	const [exams, setExams] = useState([]);
	const [testFilter, setTestFilter] = useState("all");
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [busyId, setBusyId] = useState(null);
	const [confirmDeleteId, setConfirmDeleteId] = useState(null);
	const [feedback, setFeedback] = useState(null);
	const [modalOpen, setModalOpen] = useState(false);
	const [editingId, setEditingId] = useState(null);
	const [form, setForm] = useState(DEFAULT_FORM);
	useEffect(() => {
		let active = true;
		Promise.all([fetchCustomQuestions(), fetchManagedExams().catch(() => [])]).then(([qList, examList]) => {
			if (!active) return;
			setQuestions(qList);
			setExams(examList);
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const testOptions = useMemo(() => {
		const core = CATALOG_TESTS.map((t) => ({
			id: t.id,
			title: t.title,
			track: t.track
		}));
		const custom = exams.map((e) => ({
			id: e.id,
			title: e.title,
			track: e.track
		}));
		return [...core, ...custom];
	}, [exams]);
	const testTitleMap = useMemo(() => new Map(testOptions.map((t) => [t.id, t.title])), [testOptions]);
	const filteredQuestions = useMemo(() => questions.filter((q) => testFilter === "all" || q.testId === testFilter), [questions, testFilter]);
	const openCreate = () => {
		const defaultTest = testOptions.find((t) => t.id === testFilter) ?? testOptions[0];
		setEditingId(null);
		setForm({
			...DEFAULT_FORM,
			testId: defaultTest?.id ?? CATALOG_TESTS[0].id,
			track: defaultTest?.track ?? "HSC"
		});
		setModalOpen(true);
	};
	const openEdit = (q) => {
		setEditingId(q.id);
		setForm({
			testId: q.testId,
			track: q.track,
			question: q.question,
			opt0: q.options[0],
			opt1: q.options[1],
			opt2: q.options[2],
			opt3: q.options[3],
			correctIndex: String(q.correctIndex),
			explanation: q.explanation
		});
		setModalOpen(true);
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!user) return;
		const options = [
			form.opt0.trim(),
			form.opt1.trim(),
			form.opt2.trim(),
			form.opt3.trim()
		];
		if (form.question.trim().length < 5 || options.some((o) => !o)) {
			setFeedback({
				type: "err",
				text: "Enter a valid question and all 4 options."
			});
			return;
		}
		const correctIndex = Math.min(3, Math.max(0, Number(form.correctIndex) || 0));
		setSaving(true);
		setFeedback(null);
		try {
			if (editingId) {
				await updateCustomQuestion(editingId, {
					question: form.question.trim(),
					options,
					correctIndex,
					explanation: form.explanation.trim() || "Review the textbook formula."
				});
				setQuestions((prev) => prev.map((q) => q.id === editingId ? {
					...q,
					question: form.question.trim(),
					options,
					correctIndex,
					explanation: form.explanation.trim() || "Review the textbook formula."
				} : q));
				setFeedback({
					type: "ok",
					text: "Question updated."
				});
			} else {
				const id = await createCustomQuestion({
					testId: form.testId,
					track: form.track,
					question: form.question.trim(),
					options,
					correctIndex,
					explanation: form.explanation.trim() || "Review the textbook formula.",
					createdById: user.uid
				});
				setQuestions((prev) => [{
					id,
					testId: form.testId,
					track: form.track,
					question: form.question.trim(),
					options,
					correctIndex,
					explanation: form.explanation.trim() || "Review the textbook formula.",
					createdById: user.uid,
					createdAt: null
				}, ...prev]);
				setFeedback({
					type: "ok",
					text: "Question added to bank."
				});
			}
			setModalOpen(false);
		} catch {
			setFeedback({
				type: "err",
				text: "Could not save question. Please retry."
			});
		} finally {
			setSaving(false);
		}
	};
	const handleDelete = async (id) => {
		setBusyId(id);
		try {
			await deleteCustomQuestion(id);
			setQuestions((prev) => prev.filter((q) => q.id !== id));
			setConfirmDeleteId(null);
			setFeedback({
				type: "ok",
				text: "Question deleted."
			});
		} finally {
			setBusyId(null);
		}
	};
	return <div className="space-y-6">
		<div className="flex flex-wrap items-end justify-between gap-4">
			<div>
				<h1 className="text-2xl font-extrabold tracking-tight text-[var(--tx)]">
					Question Bank
				</h1>
				<p className="mt-1 text-sm text-[var(--mu)]">
					Add, edit, and organize MCQ questions for core tests and custom exams.
				</p>
			</div>

			<div className="flex flex-wrap items-center gap-2">
				<select value={testFilter} onChange={(e) => setTestFilter(e.target.value)} aria-label="Filter by exam" className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-3 py-2 text-xs font-semibold text-[var(--tx)]">
					<option value="all">All Exams</option>
					{testOptions.map((t) => <option key={t.id} value={t.id}>
						{t.title}
					</option>)}
				</select>
				<button type="button" onClick={openCreate} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
					<Plus className="h-4 w-4" />
					Add Question
				</button>
			</div>
		</div>

		{feedback && <div className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${feedback.type === "ok" ? "bg-[var(--ok)]/10 border-[var(--ok)]/30 text-[var(--ok)]" : "bg-[var(--pr)]/10 border-[var(--pr)]/30 text-[var(--pr)]"}`}>
			{feedback.text}
		</div>}

		{loading ? <div className="flex items-center gap-2 py-12 text-sm text-[var(--mu)]">
			<Loader2 className="h-4 w-4 animate-spin text-[var(--ok)]" />
			Loading questions…
		</div> : filteredQuestions.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--bd)] bg-[var(--cd)] p-10 text-center text-sm text-[var(--mu)]">
			No custom questions found for this exam yet. Click “Add Question” to create one.
		</div> : <div className="space-y-3">
			{filteredQuestions.map((q, idx) => <article key={q.id} className="rounded-2xl border border-[var(--bd)] bg-[var(--cd)] p-5 space-y-3">
				<div className="flex items-start justify-between gap-3">
					<div>
						<p className="text-[11px] font-semibold text-[var(--ac)]">
							Q{idx + 1} · {q.track} · {testTitleMap.get(q.testId) ?? q.testId}
						</p>
						<h3 className="text-sm font-bold text-[var(--tx)] mt-0.5">{q.question}</h3>
					</div>
					<div className="flex items-center gap-1.5 shrink-0">
						<button type="button" onClick={() => openEdit(q)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--tx)]">
							<Pencil className="h-3.5 w-3.5" />
						</button>
						{confirmDeleteId === q.id ? <div className="inline-flex items-center gap-1">
							<button type="button" disabled={busyId === q.id} onClick={() => handleDelete(q.id)} className="rounded bg-[var(--pr)] px-2 py-1 text-[10px] font-bold text-white">
								Delete
							</button>
							<button type="button" onClick={() => setConfirmDeleteId(null)} className="rounded border border-[var(--bd)] px-1.5 py-1 text-[10px] text-[var(--mu)]">
								No
							</button>
						</div> : <button type="button" onClick={() => setConfirmDeleteId(q.id)} className="rounded-lg border border-[var(--bd)] p-1.5 text-[var(--mu)] hover:text-[var(--pr)]">
							<Trash2 className="h-3.5 w-3.5" />
						</button>}
					</div>
				</div>

				<div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
					{q.options.map((opt, i) => {
						const isCorrect = i === q.correctIndex;
						return <div key={`${q.id}-${i}`} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${isCorrect ? "border-[var(--ok)]/40 bg-[var(--ok)]/10 text-[var(--tx)] font-semibold" : "border-[var(--bd)] bg-[var(--bg)] text-[var(--mu)]"}`}>
							{isCorrect && <CheckCircle2 className="h-3.5 w-3.5 text-[var(--ok)] shrink-0" />}
							<span>
								{String.fromCharCode(65 + i)}. {opt}
							</span>
						</div>;
					})}
				</div>

				<p className="text-xs text-[var(--mu)]">
					<span className="font-semibold text-[var(--tx)]">Explanation:</span> {q.explanation}
				</p>
			</article>)}
		</div>}

		{modalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			<div className="fixed inset-0 bg-slate-950/60" onClick={() => setModalOpen(false)} aria-hidden="true" />
			<form onSubmit={handleSubmit} className="relative z-10 w-full max-w-lg rounded-2xl border border-[var(--bd)] bg-[var(--cd)] shadow-2xl overflow-hidden">
				<div className="flex items-center justify-between px-5 py-4 border-b border-[var(--bd)]">
					<h3 className="text-base font-bold text-[var(--tx)]">
						{editingId ? "Edit Question" : "Add MCQ Question"}
					</h3>
					<button type="button" onClick={() => setModalOpen(false)} className="p-1 text-[var(--mu)] hover:text-[var(--tx)]">
						<X className="h-4 w-4" />
					</button>
				</div>
				<div className="p-5 space-y-3.5 max-h-[70vh] overflow-y-auto">
					{!editingId && <div className="grid grid-cols-2 gap-3">
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">Exam</label>
							<select value={form.testId} onChange={(e) => {
								const found = testOptions.find((t) => t.id === e.target.value);
								setForm({
									...form,
									testId: e.target.value,
									track: found?.track ?? form.track
								});
							}} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]">
								{testOptions.map((t) => <option key={t.id} value={t.id}>
									{t.title}
								</option>)}
							</select>
						</div>
						<div>
							<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
								Track
							</label>
							<select value={form.track} onChange={(e) => setForm({
								...form,
								track: e.target.value
							})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]">
								<option value="SSC">SSC</option>
								<option value="HSC">HSC</option>
								<option value="Admission">Admission</option>
							</select>
						</div>
					</div>}

					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Question Text
						</label>
						<textarea required rows={2} value={form.question} onChange={(e) => setForm({
							...form,
							question: e.target.value
						})} placeholder="Write the MCQ prompt…" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
					</div>

					<div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
						<input required value={form.opt0} onChange={(e) => setForm({
							...form,
							opt0: e.target.value
						})} placeholder="Option A" className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
						<input required value={form.opt1} onChange={(e) => setForm({
							...form,
							opt1: e.target.value
						})} placeholder="Option B" className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
						<input required value={form.opt2} onChange={(e) => setForm({
							...form,
							opt2: e.target.value
						})} placeholder="Option C" className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
						<input required value={form.opt3} onChange={(e) => setForm({
							...form,
							opt3: e.target.value
						})} placeholder="Option D" className="rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
					</div>

					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Correct Answer
						</label>
						<select value={form.correctIndex} onChange={(e) => setForm({
							...form,
							correctIndex: e.target.value
						})} className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]">
							<option value="0">Option A</option>
							<option value="1">Option B</option>
							<option value="2">Option C</option>
							<option value="3">Option D</option>
						</select>
					</div>

					<div>
						<label className="block text-xs font-semibold text-[var(--tx)] mb-1">
							Explanation
						</label>
						<textarea rows={2} value={form.explanation} onChange={(e) => setForm({
							...form,
							explanation: e.target.value
						})} placeholder="Short explanation shown after exam submission…" className="w-full rounded-lg border border-[var(--bd)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--tx)]" />
					</div>
				</div>
				<div className="flex justify-end gap-2 px-5 py-3.5 border-t border-[var(--bd)] bg-[var(--bg)]">
					<button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-[var(--bd)] bg-[var(--cd)] px-4 py-2 text-xs font-semibold text-[var(--tx)]">
						Cancel
					</button>
					<button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--pr)] hover:opacity-90 px-4 py-2 text-xs font-semibold text-white">
						{saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
						{editingId ? "Save Changes" : "Add Question"}
					</button>
				</div>
			</form>
		</div>}
	</div>;
}
