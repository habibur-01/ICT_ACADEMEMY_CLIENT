import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { assignmentService } from "../server/assignment/assignmentService";
import { errorToast, successToast } from "../utils/alert";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export function useManagedAssignments(scope = "admin", filters = {}) {
  const queryClient = useQueryClient();

  const assignmentsQuery = useQuery({
    queryKey: ["assignments", scope, filters],
    queryFn: () => assignmentService.list(scope, filters),
  });

  const coursesQuery = useQuery({
    queryKey: ["assignments", scope, "courses"],
    queryFn: () => assignmentService.getCourses(scope),
  });

  const batchesQuery = useQuery({
    queryKey: ["assignments", scope, "batches"],
    queryFn: () => assignmentService.getBatches(scope),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["assignments", scope] });
  };

  const createAssignment = useMutation({
    mutationFn: (payload) => assignmentService.create(scope, payload),
    onSuccess: () => {
      invalidate();
      successToast("Assignment created successfully");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to create assignment")),
  });

  const updateAssignment = useMutation({
    mutationFn: ({ id, data }) => assignmentService.update(scope, id, data),
    onSuccess: () => {
      invalidate();
      successToast("Assignment updated successfully");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to update assignment")),
  });

  const deleteAssignment = useMutation({
    mutationFn: (id) => assignmentService.remove(scope, id),
    onSuccess: () => {
      invalidate();
      successToast("Assignment deleted successfully");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to delete assignment")),
  });

  const gradeSubmission = useMutation({
    mutationFn: ({ submissionId, data }) =>
      assignmentService.gradeSubmission(scope, submissionId, data),
    onSuccess: () => {
      invalidate();
      successToast("Submission graded successfully");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to grade submission")),
  });

  return {
    assignmentsQuery,
    coursesQuery,
    batchesQuery,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    gradeSubmission,
  };
}

export function useAssignmentSubmissions(scope = "admin", assignmentId) {
  return useQuery({
    queryKey: ["assignments", scope, "submissions", assignmentId],
    queryFn: () => assignmentService.listSubmissions(scope, assignmentId),
    enabled: Boolean(assignmentId),
  });
}

export function useStudentAssignments() {
  const queryClient = useQueryClient();

  const assignmentsQuery = useQuery({
    queryKey: ["student", "assignments"],
    queryFn: assignmentService.studentList,
  });

  const submitAssignment = useMutation({
    mutationFn: ({ assignmentId, data }) =>
      assignmentService.submit(assignmentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["student", "assignments"] });
      successToast("Assignment submitted successfully");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to submit assignment")),
  });

  return {
    assignmentsQuery,
    submitAssignment,
  };
}
