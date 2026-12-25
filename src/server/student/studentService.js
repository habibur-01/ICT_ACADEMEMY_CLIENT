import { api } from "../../api/client";
import { ADMIN_STUDENTS_ENDPOINT } from "../../endpoint";

export const studentService = {
  getAll: async () => {
    const { data } = await api.get(ADMIN_STUDENTS_ENDPOINT);
    const list = data?.data ?? data;
    return Array.isArray(list) ? list : [];
  },

  getById: async (id) => {
    const { data } = await api.get(`${ADMIN_STUDENTS_ENDPOINT}/${id}`);
    return data?.data ?? data;
  },

  getEnrollments: async (id) => {
    const { data } = await api.get(
      `${ADMIN_STUDENTS_ENDPOINT}/${id}/enrollments`
    );
    const list = data?.data ?? data;
    return Array.isArray(list) ? list : [];
  },

  create: async (payload) => {
    const { data } = await api.post(ADMIN_STUDENTS_ENDPOINT, payload);
    return data?.data ?? data;
  },

  update: async (id, payload) => {
    const { data } = await api.patch(`${ADMIN_STUDENTS_ENDPOINT}/${id}`, payload);
    return data?.data ?? data;
  },

  delete: async (id) => {
    const { data } = await api.delete(`${ADMIN_STUDENTS_ENDPOINT}/${id}`);
    return data;
  },
};
