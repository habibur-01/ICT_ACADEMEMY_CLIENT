import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { courseService } from "../../server/admin/courseService";
import { successToast, errorToast } from "../../utils/alert";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export function useAdminCourses() {
  const queryClient = useQueryClient();

  const coursesQuery = useQuery({
    queryKey: ["admin", "courses"],
    queryFn: courseService.getAll,
  });

  const categoriesQuery = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: courseService.getCategories,
  });

  const invalidateCourseQueries = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "courses"] });
    queryClient.invalidateQueries({ queryKey: ["courses"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
  };

  const createCourse = useMutation({
    mutationFn: courseService.create,
    onSuccess: () => {
      invalidateCourseQueries();
      successToast("Course created successfully");
    },
    onError: (error) => {
      errorToast(getErrorMessage(error, "Failed to create course"));
    },
  });

  const updateCourse = useMutation({
    mutationFn: ({ id, data }) => courseService.update(id, data),
    onSuccess: () => {
      invalidateCourseQueries();
      successToast("Course updated successfully");
    },
    onError: (error) => {
      errorToast(getErrorMessage(error, "Failed to update course"));
    },
  });

  const updateCourseImage = useMutation({
    mutationFn: ({ id, image }) => courseService.updateImage(id, image),
    onSuccess: () => {
      invalidateCourseQueries();
      successToast("Course image updated");
    },
    onError: (error) => {
      errorToast(getErrorMessage(error, "Failed to update course image"));
    },
  });

  const deleteCourse = useMutation({
    mutationFn: courseService.delete,
    onSuccess: () => {
      invalidateCourseQueries();
      successToast("Course deleted successfully");
    },
    onError: (error) => {
      errorToast(getErrorMessage(error, "Failed to delete course"));
    },
  });

  return {
    coursesQuery,
    categoriesQuery,
    createCourse,
    updateCourse,
    updateCourseImage,
    deleteCourse,
  };
}
