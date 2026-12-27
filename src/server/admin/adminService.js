
import { api } from "../../api/client";

export const adminService = {
  getStats: async () => {
    const res = await api.get("/api/admin/stats");
    return res.data;
  },
  getDashboard: async () => {
    const res = await api.get("/api/admin/dashboard");
    return res.data?.data ?? res.data;
  },
};
