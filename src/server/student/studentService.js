import { api } from "../../api/client";
import { ADMIN_STUDENTS_ENDPOINT } from "../../endpoint";

export const studentService = {
  getAll: async () => {
    const res = await api.get(ADMIN_STUDENTS_ENDPOINT);
    console.log("🚀 ~ res:", res)
    return res.data;
  },
};