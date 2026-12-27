import { api } from "../../api/client";
import {
  ADMIN_BATCHES_ENDPOINT,
  ADMIN_COURSES_ENDPOINT,
} from "../../endpoint";

export const batchService = {
  getAll: async (params = {}) => {
    const { data } = await api.get(ADMIN_BATCHES_ENDPOINT, { params });
    const list = data?.data ?? data;
    return Array.isArray(list) ? list : [];
  },

  getByCourse: async (courseId) => {
    const { data } = await api.get(
      `${ADMIN_COURSES_ENDPOINT}/${courseId}/batches`
    );
    const list = data?.data ?? data;
    return Array.isArray(list) ? list : [];
  },

  getById: async (id) => {
    const { data } = await api.get(`${ADMIN_BATCHES_ENDPOINT}/${id}`);
    return data;
  },

  create: async (payload) => {
    const { data } = await api.post(ADMIN_BATCHES_ENDPOINT, payload);
    return data;
  },

  createForCourse: async (courseId, payload) => {
    const { data } = await api.post(
      `${ADMIN_COURSES_ENDPOINT}/${courseId}/batches`,
      payload
    );
    return data;
  },

  update: async (id, payload) => {
    const { data } = await api.patch(`${ADMIN_BATCHES_ENDPOINT}/${id}`, payload);
    return data;
  },

  delete: async (id) => {
    const { data } = await api.delete(`${ADMIN_BATCHES_ENDPOINT}/${id}`);
    return data;
  },
};
