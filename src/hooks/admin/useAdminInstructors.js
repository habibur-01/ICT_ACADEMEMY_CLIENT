
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { instructorService } from "../../server/admin/instructorService";

export function useAdminInstructors() {
  const queryClient = useQueryClient();

  const instructorsQuery = useQuery({
    queryKey: ["instructors"],
    queryFn: instructorService.getAll,
  });

  const createInstructor = useMutation({
    mutationFn: instructorService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["instructors"],
      });
    },
  });

  const updatePhoto = useMutation({
    mutationFn: ({ id, image }) =>
      instructorService.updatePhoto(id, image),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["instructors"],
      });
    },
  });

  const deleteInstructor = useMutation({
    mutationFn: instructorService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["instructors"],
      });
    },
  });

  return {
    instructorsQuery,
    createInstructor,
    updatePhoto,
    deleteInstructor,
  };
}
