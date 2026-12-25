import { api } from "../../api/client";
import {
  ADMIN_COURSES_ENDPOINT,
  ADMIN_CATEGORIES_ENDPOINT,
} from "../../endpoint";

export const courseService = {
  getAll: async () => {
    const { data } = await api.get(ADMIN_COURSES_ENDPOINT);
    return data;
  },

  getById: async (id) => {
    const { data } = await api.get(`${ADMIN_COURSES_ENDPOINT}/${id}`);
    return data;
  },

  getCategories: async () => {
    const { data } = await api.get(ADMIN_CATEGORIES_ENDPOINT);
    const list = data?.data ?? data;
    return Array.isArray(list) ? list : [];
  },

  create: async (payload) => {
    const { data } = await api.post(ADMIN_COURSES_ENDPOINT, payload);
    return data;
  },

  update: async (id, payload) => {
    const { data } = await api.patch(`${ADMIN_COURSES_ENDPOINT}/${id}`, payload);
    return data;
  },

  updateImage: async (id, image) => {
    const { data } = await api.put(
      `${ADMIN_COURSES_ENDPOINT}/${id}/image`,
      { image }
    );
    return data;
  },

  delete: async (id) => {
    const { data } = await api.delete(`${ADMIN_COURSES_ENDPOINT}/${id}`);
    return data;
  },
};
