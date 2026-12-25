import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { discussionService } from "../server/discussion/discussionService";
import { errorToast, successToast } from "../utils/alert";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

export function useDiscussionBatches(scope = "student") {
  return useQuery({
    queryKey: ["discussions", scope, "batches"],
    queryFn: () => discussionService.getBatches(scope),
  });
}

export function useBatchDiscussions(scope = "student", batchId) {
  const queryClient = useQueryClient();

  const postsQuery = useQuery({
    queryKey: ["discussions", scope, "posts", batchId],
    queryFn: () => discussionService.getPosts(scope, batchId),
    enabled: Boolean(batchId),
    refetchInterval: 15000,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: ["discussions", scope, "posts", batchId],
    });
  };

  const createPost = useMutation({
    mutationFn: (payload) =>
      discussionService.createPost(scope, batchId, payload),
    onSuccess: () => {
      invalidate();
      successToast("Message posted");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to post message")),
  });

  const deletePost = useMutation({
    mutationFn: (postId) => discussionService.deletePost(scope, postId),
    onSuccess: () => {
      invalidate();
      successToast("Message deleted");
    },
    onError: (err) =>
      errorToast(getErrorMessage(err, "Failed to delete message")),
  });

  return {
    postsQuery,
    createPost,
    deletePost,
  };
}
