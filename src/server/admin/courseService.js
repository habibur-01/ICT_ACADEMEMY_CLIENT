
import { api } from "../../api/client";
import { COURSES_ENDPOINT } from "../../endpoint";

export const courseService = {
  getAll: async () => {
    const res = await api.get(COURSES_ENDPOINT);
    console.log("🚀 ~ data:", res.data)
    return res.data;
  },

  create: async (payload) => {
    const { data } = await api.post(COURSES_ENDPOINT, payload);
    return data;
  },

  updateImage: async (id, image) => {
    const { data } = await api.put(
      `${COURSES_ENDPOINT}/${id}/image`,
      { image }
    );
    return data;
  },

  delete: async (id) => {
    const { data } = await api.delete(`${COURSES_ENDPOINT}/${id}`);
    return data;
  },
};
