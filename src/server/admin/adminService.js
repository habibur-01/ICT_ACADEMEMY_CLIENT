
import { api } from "../../api/client";

export const adminService = {
  getStats: async () => {
    const res = await api.get("/admin/stats");
    return res.data;
  },
};
