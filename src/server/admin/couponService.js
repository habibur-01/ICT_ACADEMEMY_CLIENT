import { api } from "../../api/client";

const ENDPOINT = "/api/admin/coupons";

export const couponService = {
  getAll: async () => {
    const { data } = await api.get(ENDPOINT);
    const list = data?.data ?? data;
    return Array.isArray(list) ? list : [];
  },

  create: async (payload) => {
    const { data } = await api.post(ENDPOINT, payload);
    return data?.data ?? data;
  },

  update: async (id, payload) => {
    const { data } = await api.patch(`${ENDPOINT}/${id}`, payload);
    return data?.data ?? data;
  },

  delete: async (id) => {
    const { data } = await api.delete(`${ENDPOINT}/${id}`);
    return data;
  },
};
