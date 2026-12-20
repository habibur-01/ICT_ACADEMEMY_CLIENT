import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Clock, Loader2, RotateCcw, XCircle } from "lucide-react";
import { getTestById } from "../../data/catalog";
import { useAuth } from "../../context/AuthContext";
import { fetchCustomQuestions, submitTestAttempt } from "../../services/lmsService";
export function TestRunnerPage() {
	const { testId } = useParams();
	const { user } = useAuth();
	const test = testId ? getTestById(testId) : undefined;
	const [questions, setQuestions] = useState(test?.questions ?? []);
	const [answers, setAnswers] = useState({});
	const [secondsLeft, setSecondsLeft] = useState((test?.durationMinutes ?? 10) * 60);
	const [submitted, setSubmitted] = useState(false);
	const [submitting, setSubmitting] = useState(false);
	const [saveError, setSaveError] = useState(null);
	useEffect(() => {
		if (!test) return;
		let active = true;
		setQuestions(test.questions);
		setAnswers({});
		setSecondsLeft(test.durationMinutes * 60);
		setSubmitted(false);
		fetchCustomQuestions(test.id).then((custom) => {
			if (active && custom.length > 0) {
				const mapped = custom.map((c) => ({
					id: c.id,
					question: c.question,
					options: c.options,
					correctIndex: c.correctIndex,
					explanation: c.explanation
				}));
				setQuestions([...test.questions, ...mapped]);
			}
		}).catch(() => { });
		return () => {
			active = false;
		};
	}, [test]);
	const handleSubmit = useCallback(async () => {
		if (!test || submitted || submitting) return;
		setSubmitting(true);
		setSaveError(null);
		let correct = 0;
		let wrong = 0;
		for (const q of questions) {
			if (answers[q.id] === undefined) continue;
			if (answers[q.id] === q.correctIndex) correct++;
			else wrong++;
		}
		const timeTaken = Math.max(1, test.durationMinutes * 60 - secondsLeft);
		setSubmitted(true);
		if (user) {
			try {
				await submitTestAttempt({
					studentId: user.uid,
					testId: test.id,
					testTitle: test.title,
					track: test.track,
					score: correct,
					totalMarks: questions.length,
					correctCount: correct,
					wrongCount: wrong,
					timeTakenSeconds: timeTaken
				});
			} catch {
				setSaveError("Your score was calculated below, though saving to history failed.");
			}
		}
		setSubmitting(false);
	}, [
		test,
		submitted,
		submitting,
		questions,
		answers,
		secondsLeft,
		user
	]);
	useEffect(() => {
		if (submitted || !test) return;
		const timer = window.setInterval(() => {
			setSecondsLeft((prev) => {
				if (prev <= 1) {
					void handleSubmit();
					return 0;
				}
				return prev - 1;
			});
		}, 1e3);
		return () => window.clearInterval(timer);
	}, [
		submitted,
		test,
		handleSubmit
	]);
	if (!test) {
		return <div className="py-16 text-center">
			<p className="text-lg font-bold text-slate-900 dark:text-white">Test not found</p>
			<Link to="/student/tests" className="mt-4 inline-block text-sm font-semibold text-[#EE3B2B]">
				← Back to Tests
			</Link>
		</div>;
	}
	const mins = Math.floor(secondsLeft / 60);
	const secs = secondsLeft % 60;
	const answeredCount = Object.keys(answers).length;
	const correctCount = questions.filter((q) => answers[q.id] === q.correctIndex).length;
	const wrongCount = questions.filter((q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex).length;
	return <div className="max-w-4xl mx-auto space-y-6">
		<div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-5 sticky top-[4.5rem] z-20">
			<div>
				<Link to="/student/tests" className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#EE3B2B]">
					<ArrowLeft className="h-3.5 w-3.5" />
					All Tests
				</Link>
				<h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
					{test.title}
				</h1>
				<p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
					{answeredCount}/{questions.length} answered · {test.track}
				</p>
			</div>

			<div className="flex items-center gap-3">
				{!submitted && <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-[#182246] px-3 py-2 text-sm font-bold text-slate-900 dark:text-white font-mono tabular-nums">
					<Clock className="h-4 w-4 text-[#EE3B2B]" />
					{String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
				</div>}

				{!submitted ? <button onClick={handleSubmit} disabled={submitting} className="inline-flex items-center gap-2 rounded-lg bg-[#EE3B2B] hover:bg-[#D62F20] px-4 py-2 text-sm font-semibold text-white">
					{submitting && <Loader2 className="h-4 w-4 animate-spin" />}
					Submit Exam
				</button> : <button onClick={() => {
					setAnswers({});
					setSecondsLeft(test.durationMinutes * 60);
					setSubmitted(false);
					setSaveError(null);
				}} className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-800 dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800">
					<RotateCcw className="h-4 w-4" />
					Retake
				</button>}
			</div>
		</div>

		{submitted && <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50 dark:bg-emerald-950/30 p-6">
			<h2 className="text-xl font-extrabold text-emerald-900 dark:text-emerald-200 tabular-nums">
				Score: {correctCount} / {questions.length} (
				{Math.round(correctCount / Math.max(1, questions.length) * 100)}%)
			</h2>
			<p className="mt-1 text-sm text-emerald-800 dark:text-emerald-300 tabular-nums">
				Correct: {correctCount} · Wrong: {wrongCount} · Unanswered:{" "}
				{questions.length - answeredCount}
			</p>
			{saveError && <p className="mt-2 text-xs text-red-600 dark:text-red-400">{saveError}</p>}
		</div>}

		<div className="space-y-4">
			{questions.map((q, idx) => {
				const picked = answers[q.id];
				return <div key={q.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111834] p-6">
					<p className="text-sm font-bold text-slate-900 dark:text-white leading-relaxed">
						<span className="text-[#EE3B2B] mr-2 tabular-nums">{idx + 1}.</span>
						{q.question}
					</p>

					<div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
						{q.options.map((opt, optIdx) => {
							const isPicked = picked === optIdx;
							const isCorrect = q.correctIndex === optIdx;
							let style = "border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#182246]/50 text-slate-800 dark:text-slate-200 hover:border-slate-400";
							if (submitted) {
								if (isCorrect) {
									style = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold";
								} else if (isPicked && !isCorrect) {
									style = "border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200";
								}
							} else if (isPicked) {
								style = "border-[#EE3B2B] bg-[#EE3B2B]/10 text-slate-900 dark:text-white font-semibold";
							}
							return <button key={opt} type="button" disabled={submitted} onClick={() => setAnswers((prev) => ({
								...prev,
								[q.id]: optIdx
							}))} className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${style}`}>
								<span>{opt}</span>
								{submitted && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />}
								{submitted && isPicked && !isCorrect && <XCircle className="h-4 w-4 text-red-500 shrink-0" />}
							</button>;
						})}
					</div>

					{submitted && <p className="mt-4 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#0E142D] rounded-lg p-3 leading-relaxed">
						<strong>Explanation:</strong> {q.explanation}
					</p>}
				</div>;
			})}
		</div>
	</div>;
}
