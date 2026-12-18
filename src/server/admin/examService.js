
import { api } from "../../api/client";

export const examService = {
  getQuestions: async (courseId) => {
    const { data } = await api.get(
      `/admin/questions/${courseId}`
    );
    return data.data;
  },

  createQuestion: async (payload) => {
    const { data } = await api.post(
      "/admin/questions",
      payload
    );
    return data;
  },

  deleteQuestion: async (id) => {
    const { data } = await api.delete(
      `/admin/questions/${id}`
    );
    return data;
  },
};
