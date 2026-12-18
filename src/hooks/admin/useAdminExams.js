
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { examService } from "../../server/admin/examService";

export function useAdminQuestions(courseId) {
  return useQuery({
    queryKey: ["admin", "questions", courseId],
    queryFn: () => examService.getQuestions(courseId),
    enabled: !!courseId,
  });
}

export function useAdminExamMutations(courseId) {
  const queryClient = useQueryClient();

  const createQuestion = useMutation({
    mutationFn: examService.createQuestion,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin", "questions", courseId],
      });

      queryClient.invalidateQueries({
        queryKey: ["courses"],
      });
    },
  });

  const deleteQuestion = useMutation({
    mutationFn: examService.deleteQuestion,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin", "questions", courseId],
      });

      queryClient.invalidateQueries({
        queryKey: ["courses"],
      });
    },
  });

  return { createQuestion, deleteQuestion };
}
