import { api } from "../../api/client";

const prefix = (scope) => (scope === "teacher" ? "/api/teacher" : "/api/admin");
const unwrapList = (res) => {
  const list = res.data?.data ?? res.data;
  return Array.isArray(list) ? list : [];
};
const unwrapItem = (res) => res.data?.data ?? res.data;

export const assignmentService = {
  getCourses: async (scope = "admin") =>
    unwrapList(await api.get(`${prefix(scope)}/courses`)),

  getBatches: async (scope = "admin") =>
    unwrapList(await api.get(`${prefix(scope)}/batches`)),

  list: async (scope = "admin", params = {}) =>
    unwrapList(await api.get(`${prefix(scope)}/assignments`, { params })),

  create: async (scope = "admin", payload) =>
    unwrapItem(await api.post(`${prefix(scope)}/assignments`, payload)),

  update: async (scope = "admin", id, payload) =>
    unwrapItem(await api.patch(`${prefix(scope)}/assignments/${id}`, payload)),

  remove: async (scope = "admin", id) =>
    (await api.delete(`${prefix(scope)}/assignments/${id}`)).data,

  listSubmissions: async (scope = "admin", assignmentId) =>
    unwrapList(
      await api.get(`${prefix(scope)}/assignments/${assignmentId}/submissions`)
    ),

  gradeSubmission: async (scope = "admin", submissionId, payload) =>
    unwrapItem(
      await api.patch(
        `${prefix(scope)}/assignment-submissions/${submissionId}/grade`,
        payload
      )
    ),

  // Student endpoints
  studentList: async () => unwrapList(await api.get("/api/assignments")),

  submit: async (assignmentId, payload) =>
    unwrapItem(await api.post(`/api/assignments/${assignmentId}/submit`, payload)),
};
