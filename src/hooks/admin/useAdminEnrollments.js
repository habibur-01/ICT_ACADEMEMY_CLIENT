import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { enrollmentService } from "../../server/admin/enrollmentService";
import { successToast, errorToast } from "../../utils/alert";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export function useAdminEnrollments(filters = {}) {
  const queryClient = useQueryClient();

  const enrollmentsQuery = useQuery({
    queryKey: ["admin", "enrollments", filters],
    queryFn: () => enrollmentService.getAll(filters),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "enrollments"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "students"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
  };

  const createEnrollment = useMutation({
    mutationFn: enrollmentService.create,
    onSuccess: () => {
      invalidate();
      successToast("Student enrolled successfully");
    },
    onError: (error) => {
      errorToast(getErrorMessage(error, "Failed to enroll student"));
    },
  });

  const updateEnrollment = useMutation({
    mutationFn: ({ id, data }) => enrollmentService.update(id, data),
    onSuccess: () => {
      invalidate();
      successToast("Enrollment updated successfully");
    },
    onError: (error) => {
      errorToast(getErrorMessage(error, "Failed to update enrollment"));
    },
  });

  const deleteEnrollment = useMutation({
    mutationFn: enrollmentService.delete,
    onSuccess: () => {
      invalidate();
      successToast("Enrollment removed successfully");
    },
    onError: (error) => {
      errorToast(getErrorMessage(error, "Failed to remove enrollment"));
    },
  });

  return {
    enrollmentsQuery,
    createEnrollment,
    updateEnrollment,
    deleteEnrollment,
  };
}
