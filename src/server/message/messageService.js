import { api } from "../../api/client";
import { ADMIN_MESSAGES_ENDPOINT } from "../../endpoint";

export const messageService = {
  getAll: async () => {
    const res = await api.get(ADMIN_MESSAGES_ENDPOINT);
    return res.data;
  },
};