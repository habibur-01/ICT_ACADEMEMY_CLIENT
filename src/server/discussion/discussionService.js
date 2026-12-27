import { api } from "../../api/client";

const prefix = (scope) => (scope === "teacher" ? "/api/teacher" : "/api");
const unwrapList = (res) => {
  const list = res.data?.data ?? res.data;
  return Array.isArray(list) ? list : [];
};
const unwrapItem = (res) => res.data?.data ?? res.data;

export const discussionService = {
  getBatches: async (scope = "student") =>
    unwrapList(await api.get(`${prefix(scope)}/discussions/batches`)),

  getPosts: async (scope = "student", batchId) =>
    unwrapList(
      await api.get(`${prefix(scope)}/batches/${batchId}/discussions`)
    ),

  createPost: async (scope = "student", batchId, payload) =>
    unwrapItem(
      await api.post(
        `${prefix(scope)}/batches/${batchId}/discussions`,
        payload
      )
    ),

  deletePost: async (scope = "student", postId) =>
    (await api.delete(`${prefix(scope)}/discussions/${postId}`)).data,
};
