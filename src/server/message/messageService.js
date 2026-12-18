import { api } from "../../api/client";

export const messageService = {
  getAll: async () => {
    const { data } = await api.get("/admin/messages");
    return data.data;
  },
};