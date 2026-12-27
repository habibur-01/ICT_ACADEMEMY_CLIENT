import { api } from "../../api/client";

const unwrapList = (res) => {
  const list = res.data?.data ?? res.data;
  return Array.isArray(list) ? list : [];
};
const unwrapItem = (res) => res.data?.data ?? res.data;

export const certificateService = {
  // Admin endpoints
  getSettings: async () =>
    unwrapItem(await api.get("/api/admin/certificates/settings")),

  updateSettings: async (payload) =>
    unwrapItem(await api.put("/api/admin/certificates/settings", payload)),

  adminList: async () =>
    unwrapList(await api.get("/api/admin/certificates")),

  adminEligible: async () =>
    unwrapList(await api.get("/api/admin/certificates/eligible")),

  adminIssueEligible: async () =>
    unwrapItem(await api.post("/api/admin/certificates/issue-eligible")),

  adminIssueManual: async (payload) =>
    unwrapItem(await api.post("/api/admin/certificates", payload)),

  adminUpdateStatus: async (id, status) =>
    unwrapItem(await api.patch(`/api/admin/certificates/${id}`, { status })),

  adminRemove: async (id) =>
    (await api.delete(`/api/admin/certificates/${id}`)).data,

  // Student endpoints
  myCertificates: async () =>
    unwrapItem(await api.get("/api/certificates/my")),

  completeLesson: async (lessonId) =>
    unwrapItem(await api.post(`/api/lessons/${lessonId}/complete`)),
};
