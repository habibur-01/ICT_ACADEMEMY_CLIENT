
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { courseService } from "../../server/admin/courseService";

export function useAdminCourses() {
  const queryClient = useQueryClient();

  const coursesQuery = useQuery({
    queryKey: ["courses"],
    queryFn: courseService.getAll,
  });

  const createCourse = useMutation({
    mutationFn: courseService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["courses"],
      });

      queryClient.invalidateQueries({
        queryKey: ["admin", "stats"],
      });
    },
  });

  const updateCourseImage = useMutation({
    mutationFn: ({ id, image }) =>
      courseService.updateImage(id, image),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["courses"],
      });
    },
  });

  const deleteCourse = useMutation({
    mutationFn: courseService.delete,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["courses"],
      });

      queryClient.invalidateQueries({
        queryKey: ["admin", "stats"],
      });
    },
  });

  return {
    coursesQuery,
    createCourse,
    updateCourseImage,
    deleteCourse,
  };
}
