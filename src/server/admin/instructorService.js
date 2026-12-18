
import { api } from "../../api/client";

export const instructorService = {
  getAll: async () => {
    const { data } = await api.get("/instructors");
    return data.data;
  },

  create: async (payload) => {
    const { data } = await api.post(
      "/admin/instructors",
      payload
    );
    return data;
  },

  updatePhoto: async (id, image) => {
    const { data } = await api.put(
      `/admin/instructors/${id}/photo`,
      { image }
    );
    return data;
  },

  delete: async (id) => {
    const { data } = await api.delete(
      `/admin/instructors/${id}`
    );
    return data;
  },
};
