import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Formik } from "formik";
import * as Yup from "yup";
import {
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Download,
  FileText,
  HelpCircle,
  Loader2,
  Paperclip,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { useExamDetail, useExamSystem } from "../../hooks/useExamSystem";
import { api } from "../../api/client";
import { FormInput, SelectField } from "../ui";
import { confirmAction, errorToast } from "../../utils/alert";

const examSchema = Yup.object({
  title: Yup.string().trim().required("Exam title is required"),
  course_id: Yup.string().required("Course is required"),
  type: Yup.string().oneOf(["mcq", "written"]).required(),
  duration: Yup.number().min(1, "At least 1 minute").required("Duration is required"),
  pass_marks: Yup.number().min(0, "Cannot be negative").required("Pass marks required"),
});

const STATUS_BADGE = {
  published: "bg-emerald-100 text-emerald-700",
  pending_approval: "bg-amber-100 text-amber-700",
  draft: "bg-slate-100 text-slate-700",
};

export default function ExamWorkspace({ scope = "admin", mode = "overview" }) {
  const isAdmin = scope === "admin";
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [examModalOpen, setExamModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState(null);
  const [selectedExamId, setSelectedExamId] = useState(
    searchParams.get("examId") || ""
  );
  const [evaluatingAttempt, setEvaluatingAttempt] = useState(null);
  const [evalValues, setEvalValues] = useState({});

  // Question form state
  const [qText, setQText] = useState("");
  const [qMarks, setQMarks] = useState("1");
  const [qOpts, setQOpts] = useState(["", "", "", ""]);
  const [qCorrect, setQCorrect] = useState("0");
  const [qSample, setQSample] = useState("");
  const [qAttachment, setQAttachment] = useState(null);
  const qFileRef = useRef(null);

  useEffect(() => {
    const paramId = searchParams.get("examId");
    if (paramId) setSelectedExamId(paramId);
  }, [searchParams]);

  const {
    overviewQuery,
    examsQuery,
    coursesQuery,
    batchesQuery,
    attemptsQuery,
    createExam,
    updateExam,
    publishExam,
    publishResults,
    deleteExam,
    addQuestion,
    deleteQuestion,
    evaluateAttempt,
  } = useExamSystem(scope);

  const overview = overviewQuery.data || {};
  const exams = Array.isArray(examsQuery.data) ? examsQuery.data : [];
  const courses = Array.isArray(coursesQuery.data) ? coursesQuery.data : [];
  const batches = Array.isArray(batchesQuery.data) ? batchesQuery.data : [];
  const attempts = Array.isArray(attemptsQuery.data) ? attemptsQuery.data : [];
  const [modalCourseId, setModalCourseId] = useState("");
  const [modalCourseModules, setModalCourseModules] = useState([]);

  useEffect(() => {
    if (!examModalOpen) return;
    const cid = modalCourseId || (editingExam?.course_id ? String(editingExam.course_id) : courses[0]?.id ? String(courses[0].id) : "");
    if (!cid) {
      setModalCourseModules([]);
      return;
    }
    let active = true;
    api
      .get(`${isAdmin ? "/api/admin" : "/api/teacher"}/courses/${cid}/modules`)
      .then((res) => {
        if (!active) return;
        const list = res.data?.data ?? res.data ?? [];
        setModalCourseModules(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (active) setModalCourseModules([]);
      });
    return () => {
      active = false;
    };
  }, [examModalOpen, modalCourseId, editingExam, courses, isAdmin]);

  useEffect(() => {
    if (!selectedExamId && exams.length > 0) {
      setSelectedExamId(String(exams[0].id));
    }
  }, [exams, selectedExamId]);

  const examDetailQuery = useExamDetail(scope, selectedExamId);
  const selectedExam = examDetailQuery.data || null;

  const filteredExams = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exams.filter((e) => {
      const matchesCourse =
        courseFilter === "all" || String(e.course_id) === String(courseFilter);
      const matchesStatus = statusFilter === "all" || e.status === statusFilter;
      const matchesSearch =
        !q ||
        e.title?.toLowerCase().includes(q) ||
        e.course?.title?.toLowerCase().includes(q) ||
        e.batch?.name?.toLowerCase().includes(q);
      return matchesCourse && matchesStatus && matchesSearch;
    });
  }, [exams, search, courseFilter, statusFilter]);

  const filteredAttempts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attempts.filter((a) => {
      if (mode === "evaluate" && a.status === "evaluated") return false;
      const matchesExam =
        !selectedExamId || mode !== "questions"
          ? true
          : String(a.exam_id) === String(selectedExamId);
      const matchesCourse =
        courseFilter === "all" ||
        String(a.exam?.course_id) === String(courseFilter);
      const matchesSearch =
        !q ||
        a.student?.name?.toLowerCase().includes(q) ||
        a.student?.email?.toLowerCase().includes(q) ||
        a.exam?.title?.toLowerCase().includes(q);
      return matchesExam && matchesCourse && matchesSearch;
    });
  }, [attempts, search, courseFilter, mode, selectedExamId]);

  const handleDeleteExam = async (exam) => {
    const res = await confirmAction({
      title: `Delete "${exam.title}"?`,
      text: "This will remove the exam, its questions, and all student attempts.",
      confirmButtonText: "Delete",
    });
    if (res.isConfirmed) deleteExam.mutate(exam.id);
  };

  const handleDeleteQuestion = async (examId, questionId) => {
    const res = await confirmAction({
      title: "Delete question?",
      text: "This question will be permanently removed from the exam.",
      confirmButtonText: "Delete",
    });
    if (res.isConfirmed) deleteQuestion.mutate({ examId, questionId });
  };

  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (!selectedExam) return;
    if (selectedExam.type === "written" && !qText.trim() && !qAttachment) {
      errorToast("Write a question or upload a question file.");
      return;
    }
    const payload =
      selectedExam.type === "mcq"
        ? {
            question: qText.trim(),
            marks: Number(qMarks) || 1,
            options: qOpts.map((o) => o.trim()),
            correct_index: Number(qCorrect),
          }
        : {
            question: qText.trim(),
            marks: Number(qMarks) || 1,
            sample_answer: qSample.trim() || null,
            attachment_name: qAttachment?.name || null,
            attachment_data: qAttachment?.data || null,
          };

    addQuestion.mutate(
      { examId: selectedExam.id, data: payload },
      {
        onSuccess: () => {
          setQText("");
          setQMarks("1");
          setQOpts(["", "", "", ""]);
          setQCorrect("0");
          setQSample("");
          setQAttachment(null);
          if (qFileRef.current) qFileRef.current.value = "";
        },
      }
    );
  };

  const openEvaluateModal = (attempt) => {
    const initial = {};
    (attempt.answers || []).forEach((ans) => {
      initial[ans.id] = {
        marks_awarded: String(ans.marks_awarded ?? 0),
        feedback: ans.feedback || "",
      };
    });
    setEvalValues(initial);
    setEvaluatingAttempt(attempt);
  };

  const submitEvaluation = (e) => {
    e.preventDefault();
    if (!evaluatingAttempt) return;
    const evaluations = (evaluatingAttempt.answers || []).map((ans) => ({
      answer_id: ans.id,
      marks_awarded: Number(evalValues[ans.id]?.marks_awarded ?? 0),
      feedback: evalValues[ans.id]?.feedback || null,
    }));
    evaluateAttempt.mutate(
      { attemptId: evaluatingAttempt.id, evaluations },
      { onSuccess: () => setEvaluatingAttempt(null) }
    );
  };

  const exportResultsCsv = () => {
    const headers = [
      "Attempt ID",
      "Student",
      "Email",
      "Exam",
      "Course",
      "Batch",
      "Score",
      "Total Marks",
      "Status",
    ];
    const rows = filteredAttempts.map((a) => [
      a.id,
      a.student?.name || `User #${a.user_id}`,
      a.student?.email || "",
      a.exam?.title || "",
      a.exam?.course?.title || "",
      a.exam?.batch?.name || "All Batches",
      a.total_score,
      a.total_marks,
      a.status,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "exam-results.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

const toLocalInput = (val) => {
  if (!val) return "";
  const d = new Date(val);
  if (!Number.isFinite(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

  const initialExamValues = editingExam
    ? {
        title: editingExam.title || "",
        course_id: String(editingExam.course_id || ""),
        batch_id: editingExam.batch_id ? String(editingExam.batch_id) : "",
        type: editingExam.type || "mcq",
        duration: String(editingExam.duration || 30),
        pass_marks: String(editingExam.pass_marks ?? 0),
        starts_at: toLocalInput(editingExam.starts_at),
        ends_at: toLocalInput(editingExam.ends_at),
        required_module_id: editingExam.required_module_id
          ? String(editingExam.required_module_id)
          : "",
        description: editingExam.description || "",
      }
    : {
        title: "",
        course_id: courses[0]?.id ? String(courses[0].id) : "",
        batch_id: "",
        type: "mcq",
        duration: "30",
        pass_marks: "40",
        starts_at: "",
        ends_at: "",
        required_module_id: "",
        description: "",
      };

  const headingMap = {
    overview: isAdmin ? "Exam Overview" : "My Exams",
    all: "All Exams",
    create: "Create Exam",
    questions: "Question Bank",
    attempts: "Exam Attempts",
    evaluate: "Evaluate Submissions",
    results: isAdmin ? "Results & Analytics" : "Exam Results",
  };

  const showExamsTable = ["overview", "all", "create"].includes(mode);
  const showQuestionBank = mode === "questions";
  const showAttemptsTable = ["attempts", "evaluate", "results"].includes(mode);

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <ClipboardList size={22} className="text-indigo-600" />
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              {headingMap[mode] || "Exams & Assessments"}
            </h1>
            <p className="text-xs text-gray-500">
              {isAdmin
                ? "Full control over all exams, approvals, questions, attempts, and results."
                : "Create and manage exams for your batches, add questions, and evaluate submissions."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {showAttemptsTable && (
            <button
              type="button"
              onClick={exportResultsCsv}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              <Download size={16} />
              Export Results
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setEditingExam(null);
              setExamModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus size={18} />
            Create Exam
          </button>
        </div>
      </div>

      {/* Overview Stats */}
      {(mode === "overview" || mode === "results") && (
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
          {[
            { label: "Total Exams", value: overview.totalExams ?? exams.length },
            { label: "Published", value: overview.publishedExams ?? 0 },
            {
              label: "Pending Approval",
              value: overview.pendingApprovalExams ?? 0,
            },
            { label: "Total Questions", value: overview.totalQuestions ?? 0 },
            {
              label: "Pending Evaluations",
              value: overview.pendingEvaluations ?? 0,
            },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl bg-white px-5 py-4 shadow-sm">
              <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
              <p className="mt-1 text-xs font-semibold text-gray-500">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Exams Table */}
      {showExamsTable && (
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <FormInput
              type="search"
              icon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exam title, course, or batch..."
              containerClassName="min-w-[220px] flex-1"
              className="h-10 rounded-lg bg-white"
            />
            <SelectField
              value={courseFilter}
              onChange={setCourseFilter}
              searchable
              searchPlaceholder="Search course..."
              className="min-w-[190px]"
              options={[
                { value: "all", label: "All Courses" },
                ...courses.map((c) => ({ value: String(c.id), label: c.title })),
              ]}
            />
            <SelectField
              value={statusFilter}
              onChange={setStatusFilter}
              className="min-w-[160px]"
              options={[
                { value: "all", label: "All Statuses" },
                { value: "published", label: "Published" },
                { value: "pending_approval", label: "Pending Approval" },
                { value: "draft", label: "Draft" },
              ]}
            />
          </div>

          {examsQuery.isLoading ? (
            <div className="flex items-center gap-2 py-8 text-sm text-gray-500">
              <Loader2 size={16} className="animate-spin text-indigo-600" />
              Loading exams...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-xs font-bold uppercase text-gray-600">
                    <th className="px-3 py-3">Exam Title</th>
                    <th className="px-3 py-3">Course / Batch</th>
                    <th className="px-3 py-3">Type</th>
                    <th className="px-3 py-3">Questions / Marks</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Results</th>
                    <th className="px-3 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredExams.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                        No exams found.
                      </td>
                    </tr>
                  ) : (
                    filteredExams.map((exam) => (
                      <tr key={exam.id} className="hover:bg-slate-50">
                        <td className="px-3 py-3.5">
                          <p className="font-bold text-gray-900">{exam.title}</p>
                          <p className="text-xs text-gray-500">
                            <Clock size={12} className="mr-1 inline" />
                            {exam.duration} min · Pass: {exam.pass_marks}
                          </p>
                        </td>
                        <td className="px-3 py-3.5 text-xs text-gray-700">
                          <p className="font-semibold">
                            {exam.course?.title || `Course #${exam.course_id}`}
                          </p>
                          <p className="text-gray-500">
                            {exam.batch?.name || "All Batches"}
                          </p>
                        </td>
                        <td className="px-3 py-3.5 uppercase text-xs font-semibold text-gray-700">
                          {exam.type}
                        </td>
                        <td className="px-3 py-3.5 text-xs text-gray-700">
                          {exam.question_count ?? 0} Qs · {exam.total_marks ?? 0} marks
                        </td>
                        <td className="px-3 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                              STATUS_BADGE[exam.status] || "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {(exam.status || "draft").replace("_", " ")}
                          </span>
                        </td>
                        <td className="px-3 py-3.5">
                          {isAdmin ? (
                            <button
                              type="button"
                              onClick={() =>
                                publishResults.mutate({
                                  id: exam.id,
                                  results_published: !exam.results_published,
                                })
                              }
                              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                exam.results_published
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                              }`}
                            >
                              {exam.results_published ? "Published" : "Hidden"}
                            </button>
                          ) : (
                            <span className="text-xs text-gray-500">
                              {exam.results_published ? "Published" : "Pending Admin"}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3.5 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  `${isAdmin ? "/admin" : "/teacher"}/exams/questions?examId=${exam.id}`
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                              title="Manage Questions"
                            >
                              <HelpCircle size={12} />
                              Questions
                            </button>
                            {isAdmin && exam.status !== "published" && (
                              <button
                                type="button"
                                onClick={() =>
                                  publishExam.mutate({
                                    id: exam.id,
                                    status: "published",
                                  })
                                }
                                title="Publish / Approve Exam"
                                className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                              >
                                Publish
                              </button>
                            )}
                            {!isAdmin && exam.status === "draft" && (
                              <button
                                type="button"
                                onClick={() =>
                                  publishExam.mutate({
                                    id: exam.id,
                                    status: "pending_approval",
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                              >
                                <Send size={12} />
                                Request Publish
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingExam(exam);
                                setExamModalOpen(true);
                              }}
                              className="rounded-lg p-1.5 text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
                              title="Edit Exam"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteExam(exam)}
                              className="rounded-lg p-1.5 text-gray-600 hover:bg-red-50 hover:text-red-600"
                              title="Delete Exam"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Question Bank */}
      {showQuestionBank && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-800">
            <div className="flex items-center gap-2">
              <HelpCircle size={16} className="shrink-0 text-indigo-600" />
              <span>
                <strong>Note:</strong> Please create an exam first before adding questions. Once created, select the exam from the dropdown below to add MCQ or Written questions.
              </span>
            </div>
            {exams.length === 0 && (
              <button
                type="button"
                onClick={() => {
                  setEditingExam(null);
                  setExamModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Plus size={14} />
                Create Exam
              </button>
            )}
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <SelectField
              label="Select Exam"
              searchable
              searchPlaceholder="Search exam..."
              value={selectedExamId}
              onChange={setSelectedExamId}
              className="max-w-md"
              options={exams.map((e) => ({
                value: String(e.id),
                label: `${e.title} (${e.type.toUpperCase()})`,
              }))}
            />
          </div>

          {selectedExam && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <form
                onSubmit={handleAddQuestion}
                className="space-y-4 rounded-xl bg-white p-5 shadow-sm"
              >
                <h3 className="flex items-center gap-2 text-base font-bold text-gray-800">
                  <HelpCircle size={18} className="text-indigo-600" />
                  Add {selectedExam.type.toUpperCase()} Question
                </h3>

                <FormInput
                  as="textarea"
                  label={
                    selectedExam.type === "written"
                      ? "Question Text (Optional if file uploaded)"
                      : "Question"
                  }
                  required={selectedExam.type === "mcq"}
                  rows={3}
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  placeholder="Write question text..."
                />

                <FormInput
                  label="Marks"
                  type="number"
                  min={1}
                  required
                  value={qMarks}
                  onChange={(e) => setQMarks(e.target.value)}
                />

                {selectedExam.type === "mcq" ? (
                  <>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {qOpts.map((opt, idx) => (
                        <FormInput
                          key={idx}
                          label={`Option ${idx + 1}`}
                          required
                          value={opt}
                          onChange={(e) =>
                            setQOpts((prev) =>
                              prev.map((v, i) => (i === idx ? e.target.value : v))
                            )
                          }
                        />
                      ))}
                    </div>
                    <SelectField
                      label="Correct Option"
                      value={qCorrect}
                      onChange={setQCorrect}
                      options={[0, 1, 2, 3].map((i) => ({
                        value: String(i),
                        label: `Option ${i + 1}`,
                      }))}
                    />
                  </>
                ) : (
                  <>
                    <FormInput
                      as="textarea"
                      label="Sample Answer (Optional)"
                      rows={3}
                      value={qSample}
                      onChange={(e) => setQSample(e.target.value)}
                      placeholder="Reference answer for evaluators..."
                    />

                    <input
                      ref={qFileRef}
                      type="file"
                      accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
                      hidden
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        if (file.size > 2 * 1024 * 1024) {
                          errorToast("File size must be under 2 MB.");
                          return;
                        }
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          setQAttachment({ name: file.name, data: reader.result });
                        };
                        reader.readAsDataURL(file);
                      }}
                    />

                    {qAttachment ? (
                      <div className="flex items-center justify-between rounded-lg border border-indigo-200 bg-indigo-50/50 px-3 py-2 text-xs">
                        <span className="flex items-center gap-2 font-medium text-indigo-800 truncate">
                          <FileText size={14} />
                          {qAttachment.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setQAttachment(null);
                            if (qFileRef.current) qFileRef.current.value = "";
                          }}
                          className="text-red-500 hover:text-red-700"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => qFileRef.current?.click()}
                        className="inline-flex items-center gap-2 rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-2.5 text-xs font-semibold text-gray-700 hover:border-indigo-400 hover:bg-indigo-50/40"
                      >
                        <Paperclip size={14} />
                        Upload Question File (PDF / Image / Doc - Max 2MB)
                      </button>
                    )}
                  </>
                )}

                <button
                  type="submit"
                  disabled={addQuestion.isPending}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  <Plus size={16} />
                  {addQuestion.isPending ? "Adding..." : "Add Question"}
                </button>
              </form>

              <div className="space-y-3 rounded-xl bg-white p-5 shadow-sm">
                <h3 className="text-base font-bold text-gray-800">
                  Questions ({selectedExam.questions?.length || 0})
                </h3>
                {(selectedExam.questions || []).length === 0 ? (
                  <p className="py-8 text-center text-sm text-gray-400">
                    No questions added to this exam yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {selectedExam.questions.map((q, idx) => (
                      <div
                        key={q.id}
                        className="rounded-xl border border-gray-200 p-4 text-sm"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold text-gray-900">
                            {idx + 1}. {q.question}{" "}
                            <span className="text-xs text-indigo-600">
                              ({q.marks}m)
                            </span>
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteQuestion(selectedExam.id, q.id)
                            }
                            className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        {Array.isArray(q.options) && (
                          <ul className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
                            {q.options.map((opt, oi) => (
                              <li
                                key={oi}
                                className={`rounded px-2 py-1 ${
                                  oi === q.correct_index
                                    ? "bg-emerald-50 font-semibold text-emerald-700"
                                    : "bg-slate-50 text-gray-600"
                                }`}
                              >
                                {opt}
                              </li>
                            ))}
                          </ul>
                        )}
                        {q.attachment_data && (
                          <div className="mt-2 space-y-2">
                            {q.attachment_data.startsWith("data:image/") && (
                              <img
                                src={q.attachment_data}
                                alt={q.attachment_name || "Question attachment"}
                                className="max-h-48 rounded-lg border border-gray-200 object-contain"
                              />
                            )}
                            <a
                              href={q.attachment_data}
                              download={q.attachment_name || `question-${q.id}`}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:bg-indigo-50"
                            >
                              <Download size={13} />
                              {q.attachment_name || "Download Question File"}
                            </a>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Attempts / Evaluate / Results */}
      {showAttemptsTable && (
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <FormInput
              type="search"
              icon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student or exam..."
              containerClassName="min-w-[220px] flex-1 max-w-md"
              className="h-10 rounded-lg bg-white"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs font-bold uppercase text-gray-600">
                  <th className="px-3 py-3">Student</th>
                  <th className="px-3 py-3">Exam</th>
                  <th className="px-3 py-3">Course / Batch</th>
                  <th className="px-3 py-3">Score</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredAttempts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-gray-500">
                      No submissions found.
                    </td>
                  </tr>
                ) : (
                  filteredAttempts.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50">
                      <td className="px-3 py-3.5">
                        <p className="font-bold text-gray-900">
                          {a.student?.name || `Student #${a.user_id}`}
                        </p>
                        <p className="text-xs text-gray-500">
                          {a.student?.email || "—"}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 font-semibold text-gray-800">
                        {a.exam?.title || `Exam #${a.exam_id}`}
                      </td>
                      <td className="px-3 py-3.5 text-xs text-gray-600">
                        <p>{a.exam?.course?.title || "—"}</p>
                        <p className="text-gray-400">
                          {a.exam?.batch?.name || "All Batches"}
                        </p>
                      </td>
                      <td className="px-3 py-3.5 font-bold text-gray-900">
                        {a.total_score} / {a.total_marks}
                      </td>
                      <td className="px-3 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                            a.status === "evaluated"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {a.status === "evaluated" && <CheckCircle2 size={12} />}
                          {a.status}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => openEvaluateModal(a)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          <ClipboardCheck size={14} />
                          Evaluate
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Exam Modal */}
      {examModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => {
              setExamModalOpen(false);
              setEditingExam(null);
            }}
          />
          <div className="relative z-10 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between border-b border-gray-100 pb-4">
              <h2 className="text-lg font-bold text-gray-900">
                {editingExam ? "Edit Exam" : "Create Exam"}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setExamModalOpen(false);
                  setEditingExam(null);
                }}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <Formik
              initialValues={initialExamValues}
              enableReinitialize
              validationSchema={examSchema}
              onSubmit={(values, { resetForm }) => {
                const selectedCourse = courses.find(
                  (c) => String(c.id) === String(values.course_id)
                );
                const isRecorded = selectedCourse?.delivery_mode === "recorded";
                const payload = {
                  title: values.title.trim(),
                  course_id: Number(values.course_id),
                  batch_id: values.batch_id ? Number(values.batch_id) : null,
                  type: values.type,
                  duration: Number(values.duration),
                  pass_marks: Number(values.pass_marks),
                  starts_at:
                    !isRecorded && values.starts_at
                      ? new Date(values.starts_at).toISOString()
                      : null,
                  ends_at:
                    !isRecorded && values.ends_at
                      ? new Date(values.ends_at).toISOString()
                      : null,
                  required_module_id: values.required_module_id
                    ? Number(values.required_module_id)
                    : null,
                  description: values.description.trim() || null,
                };
                if (editingExam) {
                  updateExam.mutate(
                    { id: editingExam.id, data: payload },
                    {
                      onSuccess: () => {
                        setEditingExam(null);
                        setExamModalOpen(false);
                      },
                    }
                  );
                } else {
                  createExam.mutate(payload, {
                    onSuccess: () => {
                      resetForm();
                      setExamModalOpen(false);
                    },
                  });
                }
              }}
            >
              {({ values, handleSubmit, setFieldValue }) => {
                const courseBatches = batches.filter(
                  (b) => String(b.course_id) === String(values.course_id)
                );
                const selectedCourse = courses.find(
                  (c) => String(c.id) === String(values.course_id)
                );
                const isRecordedCourse = selectedCourse?.delivery_mode === "recorded";
                return (
                  <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FormInput
                        name="title"
                        label="Exam Title"
                        required
                        placeholder="e.g. Chapter 3 Mid-Term"
                        icon={FileText}
                      />

                      <SelectField
                        name="type"
                        label="Exam Type"
                        required
                        options={[
                          { value: "mcq", label: "MCQ" },
                          { value: "written", label: "Written" },
                        ]}
                      />

                      <SelectField
                        name="course_id"
                        label="Course"
                        required
                        searchable
                        searchPlaceholder="Search course..."
                        value={values.course_id}
                        onChange={(val) => {
                          setFieldValue("course_id", val);
                          setFieldValue("batch_id", "");
                          setFieldValue("required_module_id", "");
                          setModalCourseId(val);
                        }}
                        options={courses.map((c) => ({
                          value: String(c.id),
                          label: c.title,
                        }))}
                      />

                      <SelectField
                        name="batch_id"
                        label="Batch (Optional)"
                        searchable
                        searchPlaceholder="Search batch..."
                        placeholder="All Batches"
                        options={[
                          { value: "", label: "All Batches" },
                          ...courseBatches.map((b) => ({
                            value: String(b.id),
                            label: b.name,
                          })),
                        ]}
                      />

                      <FormInput
                        name="duration"
                        label="Duration (Minutes)"
                        type="number"
                        min={1}
                        required
                      />

                      <FormInput
                        name="pass_marks"
                        label="Pass Marks"
                        type="number"
                        min={0}
                        required
                      />

                      {!isRecordedCourse ? (
                        <>
                          <FormInput
                            name="starts_at"
                            label="Exam Start Time (Optional)"
                            type="datetime-local"
                          />
                          <FormInput
                            name="ends_at"
                            label="Exam End Time (Optional)"
                            type="datetime-local"
                          />
                        </>
                      ) : (
                        <div className="sm:col-span-2 space-y-3">
                          <SelectField
                            name="required_module_id"
                            label="Required Chapter to Unlock Quiz (Optional)"
                            placeholder="No chapter lock (open anytime)"
                            options={[
                              { value: "", label: "No chapter lock (open anytime)" },
                              ...modalCourseModules.map((m) => ({
                                value: String(m.id),
                                label: m.title,
                              })),
                            ]}
                          />
                          <div className="rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-xs text-indigo-700">
                            Recorded course exams have no fixed date/time window. Optionally select a chapter above so students must complete all lessons in that chapter before taking this quiz.
                          </div>
                        </div>
                      )}
                    </div>

                    <FormInput
                      as="textarea"
                      name="description"
                      label="Description (Optional)"
                      rows={3}
                      placeholder="Instructions for students..."
                    />

                    <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setExamModalOpen(false);
                          setEditingExam(null);
                        }}
                        className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={createExam.isPending || updateExam.isPending}
                        className="rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                      >
                        {editingExam ? "Update Exam" : "Create Exam"}
                      </button>
                    </div>
                  </form>
                );
              }}
            </Formik>
          </div>
        </div>
      )}

      {/* Evaluate Submission Modal */}
      {evaluatingAttempt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setEvaluatingAttempt(null)}
          />
          <form
            onSubmit={submitEvaluation}
            className="relative z-10 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Evaluate Submission
                </h3>
                <p className="text-xs text-gray-500">
                  {evaluatingAttempt.student?.name} · {evaluatingAttempt.exam?.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEvaluatingAttempt(null)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="max-h-[60vh] space-y-4 overflow-y-auto pr-1">
              {(evaluatingAttempt.answers || []).map((ans, idx) => (
                <div key={ans.id} className="rounded-xl border border-gray-200 p-4 space-y-2">
                  <p className="text-sm font-bold text-gray-900">
                    {idx + 1}. {ans.question?.question} (Max: {ans.question?.marks} marks)
                  </p>
                  {ans.written_answer && (
                    <p className="rounded-lg bg-slate-50 p-3 text-xs text-gray-700">
                      {ans.written_answer}
                    </p>
                  )}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <FormInput
                      label="Marks Awarded"
                      type="number"
                      min={0}
                      max={ans.question?.marks}
                      value={evalValues[ans.id]?.marks_awarded ?? "0"}
                      onChange={(e) =>
                        setEvalValues((prev) => ({
                          ...prev,
                          [ans.id]: {
                            ...prev[ans.id],
                            marks_awarded: e.target.value,
                          },
                        }))
                      }
                    />
                    <FormInput
                      label="Feedback (Optional)"
                      value={evalValues[ans.id]?.feedback ?? ""}
                      onChange={(e) =>
                        setEvalValues((prev) => ({
                          ...prev,
                          [ans.id]: {
                            ...prev[ans.id],
                            feedback: e.target.value,
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-end gap-3 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setEvaluatingAttempt(null)}
                className="rounded-lg border border-gray-200 px-5 py-2 text-sm font-semibold text-gray-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={evaluateAttempt.isPending}
                className="rounded-lg bg-indigo-600 px-6 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {evaluateAttempt.isPending ? "Saving..." : "Save Evaluation"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
