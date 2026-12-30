import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { examSystemService } from "../server/exam/examService";
import { errorToast, successToast } from "../utils/alert";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export function useExamSystem(scope = "admin", filters = {}) {
  const queryClient = useQueryClient();

  const overviewQuery = useQuery({
    queryKey: ["exam-system", scope, "overview"],
    queryFn: () => examSystemService.getOverview(scope),
  });

  const examsQuery = useQuery({
    queryKey: ["exam-system", scope, "exams", filters],
    queryFn: () => examSystemService.getExams(scope, filters),
  });

  const coursesQuery = useQuery({
    queryKey: ["exam-system", scope, "courses"],
    queryFn: () => examSystemService.getCourses(scope),
  });

  const batchesQuery = useQuery({
    queryKey: ["exam-system", scope, "batches"],
    queryFn: () => examSystemService.getBatches(scope),
  });

  const attemptsQuery = useQuery({
    queryKey: ["exam-system", scope, "attempts", filters],
    queryFn: () => examSystemService.getAttempts(scope, filters),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["exam-system", scope] });
  };

  const createExam = useMutation({
    mutationFn: (payload) => examSystemService.createExam(scope, payload),
    onSuccess: () => {
      invalidate();
      successToast("Exam created successfully");
    },
    onError: (err) => errorToast(getErrorMessage(err, "Failed to create exam")),
  });

  const updateExam = useMutation({
    mutationFn: ({ id, data }) => examSystemService.updateExam(scope, id, data),
    onSuccess: () => {
      invalidate();
      successToast("Exam updated successfully");
    },
    onError: (err) => errorToast(getErrorMessage(err, "Failed to update exam")),
  });

  const publishExam = useMutation({
    mutationFn: ({ id, status }) =>
      examSystemService.publishExam(scope, id, status),
    onSuccess: (_, vars) => {
      invalidate();
      successToast(
        vars.status === "pending_approval"
          ? "Submitted for admin approval"
          : `Exam status set to ${vars.status}`
      );
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to update exam status")),
  });

  const publishResults = useMutation({
    mutationFn: ({ id, results_published }) =>
      examSystemService.publishResults(scope, id, results_published),
    onSuccess: () => {
      invalidate();
      successToast("Results visibility updated");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to update results visibility")),
  });

  const deleteExam = useMutation({
    mutationFn: (id) => examSystemService.deleteExam(scope, id),
    onSuccess: () => {
      invalidate();
      successToast("Exam deleted successfully");
    },
    onError: (err) => errorToast(getErrorMessage(err, "Failed to delete exam")),
  });

  const addQuestion = useMutation({
    mutationFn: ({ examId, data }) =>
      examSystemService.addQuestion(scope, examId, data),
    onSuccess: () => {
      invalidate();
      successToast("Question added to exam");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to add question")),
  });

  const addQuestionsBulk = useMutation({
    mutationFn: ({ examId, questions }) =>
      examSystemService.addQuestionsBulk(scope, examId, questions),
    onSuccess: (created) => {
      invalidate();
      successToast(`Imported ${created?.length ?? 0} question(s) successfully`);
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to import questions")),
  });

  const deleteQuestion = useMutation({
    mutationFn: ({ examId, questionId }) =>
      examSystemService.deleteQuestion(scope, examId, questionId),
    onSuccess: () => {
      invalidate();
      successToast("Question removed");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to remove question")),
  });

  const evaluateAttempt = useMutation({
    mutationFn: ({ attemptId, evaluations }) =>
      examSystemService.evaluateAttempt(scope, attemptId, evaluations),
    onSuccess: () => {
      invalidate();
      successToast("Submission evaluated successfully");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to evaluate submission")),
  });

  return {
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
    addQuestionsBulk,
    deleteQuestion,
    evaluateAttempt,
  };
}

export function useExamDetail(scope = "admin", examId) {
  return useQuery({
    queryKey: ["exam-system", scope, "exam", examId],
    queryFn: () => examSystemService.getExam(scope, examId),
    enabled: Boolean(examId),
  });
}
