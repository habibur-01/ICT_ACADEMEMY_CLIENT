import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { batchService } from "../../server/admin/batchService";
import { successToast, errorToast } from "../../utils/alert";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export function useAdminBatches(filters = {}) {
  const queryClient = useQueryClient();

  const batchesQuery = useQuery({
    queryKey: ["admin", "batches", filters],
    queryFn: () => batchService.getAll(filters),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "batches"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "courses"] });
  };

  const createBatch = useMutation({
    mutationFn: batchService.create,
    onSuccess: () => {
      invalidate();
      successToast("Batch created successfully");
    },
    onError: (error) => {
      errorToast(getErrorMessage(error, "Failed to create batch"));
    },
  });

  const updateBatch = useMutation({
    mutationFn: ({ id, data }) => batchService.update(id, data),
    onSuccess: () => {
      invalidate();
      successToast("Batch updated successfully");
    },
    onError: (error) => {
      errorToast(getErrorMessage(error, "Failed to update batch"));
    },
  });

  const deleteBatch = useMutation({
    mutationFn: batchService.delete,
    onSuccess: () => {
      invalidate();
      successToast("Batch deleted successfully");
    },
    onError: (error) => {
      errorToast(getErrorMessage(error, "Failed to delete batch"));
    },
  });

  return {
    batchesQuery,
    createBatch,
    updateBatch,
    deleteBatch,
  };
}
