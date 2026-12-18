
import { api } from "../../api/client";
import { INSTRUCTORS_ENDPOINT } from "../../endpoint";

export const instructorService = {
  getAll: async () => {
    const res = await api.get(INSTRUCTORS_ENDPOINT);
    return res.data;
  },

  create: async (payload) => {
    const res = await api.post(
      "/admin/instructors",
      payload
    );
    return res.data;
  },

  updatePhoto: async (id, image) => {
    const res = await api.put(
      `/admin/instructors/${id}/photo`,
      { image }
    );
    return res.data;
  },

  delete: async (id) => {
    const res = await api.delete(
      `/admin/instructors/${id}`
    );
    return res.data;
  },
};
