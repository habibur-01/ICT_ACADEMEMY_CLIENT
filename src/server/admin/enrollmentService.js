import { api } from "../../api/client";
import { ADMIN_ENROLLMENTS_ENDPOINT } from "../../endpoint";

export const enrollmentService = {
  getAll: async (params = {}) => {
    const { data } = await api.get(ADMIN_ENROLLMENTS_ENDPOINT, { params });
    const list = data?.data ?? data;
    return Array.isArray(list) ? list : [];
  },

  getStats: async () => {
    const { data } = await api.get(`${ADMIN_ENROLLMENTS_ENDPOINT}/stats`);
    return data?.data ?? data;
  },

  create: async (payload) => {
    const { data } = await api.post(ADMIN_ENROLLMENTS_ENDPOINT, payload);
    return data?.data ?? data;
  },

  update: async (id, payload) => {
    const { data } = await api.patch(`${ADMIN_ENROLLMENTS_ENDPOINT}/${id}`, payload);
    return data?.data ?? data;
  },

  delete: async (id) => {
    const { data } = await api.delete(`${ADMIN_ENROLLMENTS_ENDPOINT}/${id}`);
    return data;
  },
};
