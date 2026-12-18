import { api } from "../../api/client";

export const studentService = {
  getAll: async () => {
    const { data } = await api.get("/admin/students");
    return data.data;
  },
};