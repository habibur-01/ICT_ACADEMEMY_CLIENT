import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { studentService } from "../../server/student/studentService";
import { successToast, errorToast } from "../../utils/alert";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export function useAdminStudents() {
  const queryClient = useQueryClient();

  const studentsQuery = useQuery({
    queryKey: ["admin", "students"],
    queryFn: studentService.getAll,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "students"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
  };

  const createStudent = useMutation({
    mutationFn: studentService.create,
    onSuccess: () => {
      invalidate();
      successToast("Student created successfully");
    },
    onError: (error) => {
      errorToast(getErrorMessage(error, "Failed to create student"));
    },
  });

  const updateStudent = useMutation({
    mutationFn: ({ id, data }) => studentService.update(id, data),
    onSuccess: () => {
      invalidate();
      successToast("Student updated successfully");
    },
    onError: (error) => {
      errorToast(getErrorMessage(error, "Failed to update student"));
    },
  });

  const deleteStudent = useMutation({
    mutationFn: studentService.delete,
    onSuccess: () => {
      invalidate();
      successToast("Student deleted successfully");
    },
    onError: (error) => {
      errorToast(getErrorMessage(error, "Failed to delete student"));
    },
  });

  return {
    studentsQuery,
    createStudent,
    updateStudent,
    deleteStudent,
  };
}
